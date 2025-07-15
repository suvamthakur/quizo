import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import io from "socket.io-client";

const WaitingRoom = () => {
  const { quizId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [quizData, setQuizData] = useState(location.state?.quizData || null);
  const [participants, setParticipants] = useState([]);
  const [error, setError] = useState("");
  const [socket, setSocket] = useState(null);
  const [countdown, setCountdown] = useState(null);

  // Format date for display in Indian Standard Time (IST)
  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata", // Explicitly set to Indian time zone
    };
    return new Date(dateString).toLocaleString("en-IN", options);
  };

  // Convert server time to Indian Standard Time (IST)
  const convertToIST = (dateString) => {
    // Create a date object from the server time
    const serverDate = new Date(dateString);

    // Create a date string in ISO format with the IST timezone identifier
    // This ensures the date is interpreted in the Indian time zone
    const istDateString = new Date(
      serverDate.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );

    return istDateString;
  };

  // Calculate time remaining until quiz starts
  const calculateTimeRemaining = (scheduledTime) => {
    const now = new Date();
    const scheduled = convertToIST(scheduledTime);
    const diff = scheduled - now;

    if (diff <= 0) {
      return { hours: 0, minutes: 0, seconds: 0 };
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return { hours, minutes, seconds };
  };

  // Initialize socket connection and event listeners
  useEffect(() => {
    if (!quizId || !user) return;

    console.log("Initializing socket connection...");

    // Connect to socket server
    const newSocket = io(import.meta.env.VITE_BACKEND_URL, {
      query: { token: localStorage.getItem("token") },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    // Set up event listeners
    newSocket.on("connect", () => {
      console.log("Connected to socket server with ID:", newSocket.id);

      // Join quiz room
      newSocket.emit("join-quiz-room", {
        quizId,
        userId: user._id,
        username: user.username,
      });
    });

    // Listen for connection acknowledgment
    newSocket.on("connection_acknowledged", (data) => {
      console.log("Connection acknowledged by server:", data);
    });

    newSocket.on("joined-quiz-room", (data) => {
      if (data.success) {
        console.log(`Successfully joined quiz room: ${data.quizId}`);
      }
    });

    // Add this new event listener for the complete participants list
    newSocket.on("participants-updated", (data) => {
      console.log("Received updated participants list:", data.participants);
      setParticipants(data.participants);
    });

    // Keep the existing user-joined event for backward compatibility
    newSocket.on("user-joined", (data) => {
      console.log(`${data.username} joined the quiz room`);
      setParticipants((prev) => {
        // Check if user already exists in the list
        const existingIndex = prev.findIndex((p) => p.userId === data.userId);

        if (existingIndex !== -1) {
          // Update existing participant
          const updatedParticipants = [...prev];
          updatedParticipants[existingIndex] = {
            userId: data.userId,
            username: data.username,
            joinedAt: data.timestamp,
            status: "waiting",
          };
          return updatedParticipants;
        } else {
          // Add new participant
          return [
            ...prev,
            {
              userId: data.userId,
              username: data.username,
              joinedAt: data.timestamp,
              status: "waiting",
            },
          ];
        }
      });
    });

    newSocket.on("user-left", (data) => {
      console.log(`${data.username} left the quiz room`);
      setParticipants((prev) => {
        return prev.map((p) => {
          if (p.userId === data.userId) {
            return { ...p, status: "left" };
          }
          return p;
        });
      });
    });

    newSocket.on("quiz-started", (data) => {
      console.log("Quiz started:", data);
      // Navigate to active quiz page
      navigate(`/quizzes/active/${quizId}`);
    });

    newSocket.on("connect_error", (err) => {
      console.error("Socket connection error:", err);
      setError(
        `Failed to connect to the quiz server: ${err.message}. Please try again.`
      );
    });

    newSocket.on("error", (err) => {
      console.error("Socket error:", err);
      setError(`Socket error: ${err.message}. Please try again.`);
    });

    newSocket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
      if (reason === "io server disconnect") {
        // the disconnection was initiated by the server, reconnect manually
        newSocket.connect();
      }
      // else the socket will automatically try to reconnect
    });

    setSocket(newSocket);

    // Clean up on unmount
    return () => {
      if (newSocket) {
        newSocket.emit("leave-quiz-room", {
          quizId,
          userId: user._id,
          username: user.username,
        });
        newSocket.disconnect();
      }
    };
  }, [quizId, user, navigate]);

  // Update countdown timer
  useEffect(() => {
    if (!quizData?.scheduledFor) return;

    const timer = setInterval(() => {
      const timeRemaining = calculateTimeRemaining(quizData.scheduledFor);
      setCountdown(timeRemaining);

      // If countdown reaches zero, clear interval
      if (
        timeRemaining.hours === 0 &&
        timeRemaining.minutes === 0 &&
        timeRemaining.seconds === 0
      ) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [quizData]);

  // Initialize participants from quizData
  useEffect(() => {
    if (quizData?.participants) {
      setParticipants(quizData.participants);
    }
  }, [quizData]);

  // Handle leaving the waiting room
  const handleLeaveRoom = () => {
    if (socket) {
      socket.emit("leave-quiz-room", {
        quizId,
        userId: user._id,
        username: user.username,
      });
    }
    navigate("/quizzes");
  };

  if (!quizData) {
    return (
      <div className="max-w-3xl mx-auto text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white transition-colors duration-200">
          Quiz information not available
        </h2>
        <p className="mt-2 text-gray-600 dark:text-gray-400 transition-colors duration-200">
          {error || "Unable to load quiz data. Please try joining again."}
        </p>
        <div className="mt-6">
          <button
            onClick={() => navigate("/quizzes/join")}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            Back to Join Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg transition-colors duration-200">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
          <div>
            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white transition-colors duration-200">
              Waiting Room
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">
              Waiting for the quiz to start
            </p>
          </div>
          <button
            onClick={handleLeaveRoom}
            className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-indigo-700 dark:text-indigo-200 bg-indigo-100 dark:bg-indigo-900 hover:bg-indigo-200 dark:hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            Leave Room
          </button>
        </div>
        <div className="border-t border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <dl>
            <div className="bg-gray-50 dark:bg-gray-900 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 transition-colors duration-200">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                Quiz Title
              </dt>
              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2 transition-colors duration-200">
                {quizData.title}
              </dd>
            </div>
            <div className="bg-white dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 transition-colors duration-200">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                Creator
              </dt>
              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2 transition-colors duration-200">
                {quizData.creator?.username || "Unknown"}
              </dd>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 transition-colors duration-200">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                Category
              </dt>
              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2 transition-colors duration-200">
                {quizData.category}
                {quizData.topicName && ` - ${quizData.topicName}`}
              </dd>
            </div>
            <div className="bg-white dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 transition-colors duration-200">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                Difficulty
              </dt>
              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2 transition-colors duration-200">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    quizData.difficulty === "easy"
                      ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                      : quizData.difficulty === "medium"
                      ? "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200"
                      : "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                  } transition-colors duration-200`}
                >
                  {quizData.difficulty.charAt(0).toUpperCase() +
                    quizData.difficulty.slice(1)}
                </span>
              </dd>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 transition-colors duration-200">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                Scheduled Start Time
              </dt>
              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2 transition-colors duration-200">
                {formatDate(quizData.scheduledFor)}
              </dd>
            </div>
            <div className="bg-white dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 transition-colors duration-200">
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                Time Remaining
              </dt>
              <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2 transition-colors duration-200">
                {countdown ? (
                  <div className="flex space-x-4">
                    <div className="text-center">
                      <span className="text-2xl font-bold">
                        {countdown.hours.toString().padStart(2, "0")}
                      </span>
                      <p className="text-xs">Hours</p>
                    </div>
                    <div className="text-center">
                      <span className="text-2xl font-bold">:</span>
                    </div>
                    <div className="text-center">
                      <span className="text-2xl font-bold">
                        {countdown.minutes.toString().padStart(2, "0")}
                      </span>
                      <p className="text-xs">Minutes</p>
                    </div>
                    <div className="text-center">
                      <span className="text-2xl font-bold">:</span>
                    </div>
                    <div className="text-center">
                      <span className="text-2xl font-bold">
                        {countdown.seconds.toString().padStart(2, "0")}
                      </span>
                      <p className="text-xs">Seconds</p>
                    </div>
                  </div>
                ) : (
                  "Calculating..."
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-8 bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg transition-colors duration-200">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white transition-colors duration-200">
            Participants (
            {participants.filter((p) => p.status !== "left").length})
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">
            People who have joined this quiz
          </p>
        </div>
        <div className="border-t border-gray-200 dark:border-gray-700 transition-colors duration-200">
          <div className="divide-y divide-gray-200 dark:divide-gray-700 transition-colors duration-200">
            {participants.filter((p) => p.status !== "left").length > 0 ? (
              participants
                .filter((p) => p.status !== "left")
                .map((participant, index) => (
                  <div
                    key={participant.userId || index}
                    className="px-4 py-3 flex items-center justify-between"
                  >
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center transition-colors duration-200">
                        <span className="text-indigo-800 dark:text-indigo-200 font-medium transition-colors duration-200">
                          {participant.username?.charAt(0).toUpperCase() || "?"}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white transition-colors duration-200">
                          {participant.username}
                        </div>
                        {participant.joinedAt && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 transition-colors duration-200">
                            Joined{" "}
                            {new Date(
                              participant.joinedAt
                            ).toLocaleTimeString()}
                          </div>
                        )}
                      </div>
                    </div>
                    {participant.status && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 transition-colors duration-200">
                        {participant.status}
                      </span>
                    )}
                  </div>
                ))
            ) : (
              <div className="px-4 py-5 text-center text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">
                No participants have joined yet
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">
          The quiz will start automatically at the scheduled time.
          <br />
          You will be automatically redirected when the quiz begins.
        </p>
      </div>
    </div>
  );
};

export default WaitingRoom;

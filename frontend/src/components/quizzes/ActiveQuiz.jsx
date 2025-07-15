import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import io from "socket.io-client";

const ActiveQuiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // State for quiz data
  const [socket, setSocket] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [statistics, setStatistics] = useState({
    totalParticipants: 0,
    answeredCount: 0,
    percentCorrect: 0,
    percentIncorrect: 0,
  });
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const [answerSubmitted, setAnswerSubmitted] = useState(false);
  const [correctAnswer, setCorrectAnswer] = useState(null);
  const [explanation, setExplanation] = useState("");

  // Initialize socket connection
  useEffect(() => {
    if (!quizId || !user) return;

    console.log("Initializing socket connection for active quiz...");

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

      // Join the quiz room after connection
      newSocket.emit("join-quiz-room", {
        quizId,
        userId: user._id,
        username: user.username,
      });
      console.log(`Emitted join-quiz-room event for quiz ${quizId}`);
    });

    // Listen for connection acknowledgment
    newSocket.on("connection_acknowledged", (data) => {
      console.log("Connection acknowledged by server:", data);
    });

    // Listen for quiz question
    newSocket.on("quiz-question", (data) => {
      console.log("Received quiz question:", data);
      setCurrentQuestion(data);
      setTimeRemaining(data.timeLimit);
      setSelectedOption(null);
      setAnswerSubmitted(false);
      setCorrectAnswer(null);
      setExplanation("");
    });

    // Listen for statistics updates
    newSocket.on("statistics-update", (data) => {
      console.log("Received statistics update:", data);
      setStatistics({
        totalParticipants: data.totalParticipants,
        answeredCount: data.answeredCount,
        percentCorrect: data.percentCorrect,
        percentIncorrect: data.percentIncorrect,
      });
    });

    // Listen for answer received confirmation
    newSocket.on("answer-received", (data) => {
      console.log("Answer received confirmation:", data);
      setAnswerSubmitted(true);
    });

    // Listen for question ended event
    newSocket.on("question-ended", (data) => {
      console.log("Question ended:", data);
      // No longer setting correctAnswer and explanation here
      // as they should only be revealed at the end of the quiz
    });

    // Listen for quiz completed event
    newSocket.on("quiz-completed", (data) => {
      console.log("Quiz completed:", data);
      setQuizCompleted(true);
      setResults(data.statistics);
    });

    // Error handling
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
        newSocket.disconnect();
      }
    };
  }, [quizId, user, navigate]);

  // Timer countdown effect
  useEffect(() => {
    if (!currentQuestion || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQuestion, timeRemaining]);

  // Handle option selection
  const handleOptionSelect = (optionId) => {
    if (answerSubmitted || correctAnswer) return; // Prevent changing after submission or when answer is revealed
    setSelectedOption(optionId);
  };

  // Handle answer submission
  const handleSubmitAnswer = () => {
    if (!selectedOption || answerSubmitted || !socket || !currentQuestion)
      return;

    socket.emit("submit-answer", {
      quizId,
      questionIndex: currentQuestion.questionIndex,
      optionId: selectedOption,
    });
  };

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Handle quiz exit
  const handleExitQuiz = () => {
    navigate("/quizzes");
  };

  // Render loading state
  if (!currentQuestion && !quizCompleted && !error) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white transition-colors duration-200">
          Loading quiz...
        </h2>
        <div className="mt-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto"></div>
        </div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="max-w-3xl mx-auto text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white transition-colors duration-200">
          Error
        </h2>
        <p className="mt-2 text-gray-600 dark:text-gray-400 transition-colors duration-200">
          {error}
        </p>
        <div className="mt-6">
          <button
            onClick={handleExitQuiz}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  // Render quiz completed state with results
  if (quizCompleted) {
    return (
      <div className="max-w-6xl mx-auto py-8">
        <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg transition-colors duration-200">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white transition-colors duration-200">
              Quiz Completed!
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">
              Here are your results
            </p>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 transition-colors duration-200">
            <dl>
              <div className="bg-gray-50 dark:bg-gray-900 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 transition-colors duration-200">
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                  Total Participants
                </dt>
                <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2 transition-colors duration-200">
                  {results.leaderboard.length}
                </dd>
              </div>

              {results?.currentQuestionIndex && (
                <div className="bg-white dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 transition-colors duration-200">
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                    Total Questions
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2 transition-colors duration-200">
                    {(results?.currentQuestionIndex || 0) + 1}
                  </dd>
                </div>
              )}

              <div className="bg-white dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 transition-colors duration-200">
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                  Your Correct Answers
                </dt>
                <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2 transition-colors duration-200">
                  {results.leaderboard.find((e) => e.userId == user._id)
                    ?.correctAnswers || 0}
                </dd>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 transition-colors duration-200">
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                  Your Incorrect Answers
                </dt>
                <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2 transition-colors duration-200">
                  {results.leaderboard.find((e) => e.userId == user._id)
                    ?.incorrectAnswers || 0}
                </dd>
              </div>

              {results?.currentQuestionIndex && (
                <div className="bg-white dark:bg-gray-800 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 transition-colors duration-200">
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                    Percentage Correct
                  </dt>

                  <dd className="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2 transition-colors duration-200">
                    {((results.leaderboard.find((e) => e.userId == user._id)
                      ?.correctAnswers || 0) *
                      100) /
                      ((results?.currentQuestionIndex || 0) + 1)}
                    %
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Leaderboard Section */}
        <div className="mt-8 bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg transition-colors duration-200">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white transition-colors duration-200">
              Leaderboard
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">
              Top performers in this quiz
            </p>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-700 transition-colors duration-200">
            {results?.leaderboard && results.leaderboard.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 transition-colors duration-200">
                  <thead className="bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                      >
                        Rank
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                      >
                        Username
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                      >
                        Score
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                      >
                        Correct
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                      >
                        Incorrect
                      </th>
                      {results.currentQuestionIndex && (
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                        >
                          Percentage
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700 transition-colors duration-200">
                    {results.leaderboard.map((entry) => {
                      // Highlight the current user
                      const isCurrentUser = entry.userId === user._id;
                      return (
                        <tr
                          key={entry.userId}
                          className={`${
                            isCurrentUser
                              ? "bg-indigo-50 dark:bg-indigo-900"
                              : ""
                          } transition-colors duration-200`}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white transition-colors duration-200">
                            {entry.rank}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                            {entry.username} {isCurrentUser && "(You)"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                            {entry.score}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                            {entry.correctAnswers}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                            {entry.incorrectAnswers}
                          </td>
                          {results.currentQuestionIndex && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                              {(entry.correctAnswers * 100) /
                                (results.currentQuestionIndex + 1)}
                              %
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-4 py-5 sm:px-6 text-center text-gray-500 dark:text-gray-400 transition-colors duration-200">
                No leaderboard data available
              </div>
            )}
          </div>
        </div>

        {/* Questions and Answers Section */}
        {results?.questionsWithAnswers &&
          results.questionsWithAnswers.length > 0 && (
            <div className="mt-8 bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg transition-colors duration-200">
              <div className="px-4 py-5 sm:px-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white transition-colors duration-200">
                  Questions and Answers
                </h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">
                  Review all questions with correct answers and explanations
                </p>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 transition-colors duration-200">
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {results.questionsWithAnswers.map((question, index) => (
                    <div key={index} className="p-6">
                      <h4 className="text-xl font-medium text-gray-900 dark:text-white mb-4 transition-colors duration-200">
                        Question {index + 1}: {question.text}
                      </h4>

                      <div className="space-y-3 mb-4">
                        {question.options.map((option) => (
                          <div
                            key={option._id}
                            className={`p-3 border rounded-lg ${
                              option._id === question.correctOptionId
                                ? "border-green-500 bg-green-50 dark:bg-green-900 dark:border-green-400"
                                : "border-gray-300 dark:border-gray-600"
                            }`}
                          >
                            <div className="flex items-start">
                              <div className="flex-shrink-0">
                                <div
                                  className={`h-5 w-5 rounded-full border ${
                                    option._id === question.correctOptionId
                                      ? "border-green-500 bg-green-500 dark:border-green-400 dark:bg-green-400"
                                      : "border-gray-400 dark:border-gray-500"
                                  }`}
                                ></div>
                              </div>
                              <div className="ml-3 text-sm">
                                <label
                                  className={`font-medium ${
                                    option._id === question.correctOptionId
                                      ? "text-green-700 dark:text-green-200"
                                      : "text-gray-700 dark:text-gray-200"
                                  }`}
                                >
                                  {option.text}
                                </label>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {question.explanation && (
                        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900 rounded-lg transition-colors duration-200">
                          <h5 className="font-medium text-blue-800 dark:text-blue-200 transition-colors duration-200">
                            Explanation:
                          </h5>
                          <p className="mt-1 text-blue-700 dark:text-blue-300 transition-colors duration-200">
                            {question.explanation}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        <div className="mt-6 text-center">
          <button
            onClick={handleExitQuiz}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  // Render active quiz state
  return (
    <div className="max-w-6xl mx-auto py-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left side - Question and options */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg transition-colors duration-200">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white transition-colors duration-200">
                Question {currentQuestion.questionNumber} of{" "}
                {currentQuestion.totalQuestions}
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">
                {currentQuestion.points} points
              </p>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 px-4 py-5 sm:px-6 transition-colors duration-200">
              <h4 className="text-xl font-medium text-gray-900 dark:text-white mb-6 transition-colors duration-200">
                {currentQuestion.text}
              </h4>

              <div className="space-y-4">
                {currentQuestion.options.map((option) => (
                  <div
                    key={option._id}
                    onClick={() => handleOptionSelect(option._id)}
                    className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
                      selectedOption === option._id
                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900 dark:border-indigo-400"
                        : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                    }`}
                  >
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <div
                          className={`h-5 w-5 rounded-full border ${
                            selectedOption === option._id
                              ? "border-indigo-500 bg-indigo-500 dark:border-indigo-400 dark:bg-indigo-400"
                              : "border-gray-400 dark:border-gray-500"
                          }`}
                        ></div>
                      </div>
                      <div className="ml-3 text-sm">
                        <label
                          className={`font-medium ${
                            selectedOption === option._id
                              ? "text-indigo-700 dark:text-indigo-200"
                              : "text-gray-700 dark:text-gray-200"
                          } transition-colors duration-200`}
                        >
                          {option.text}
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Explanation section removed - will only be shown at the end of the quiz */}

              <div className="mt-6">
                <button
                  onClick={handleSubmitAnswer}
                  disabled={
                    !selectedOption || answerSubmitted || correctAnswer !== null
                  }
                  className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                    !selectedOption || answerSubmitted || correctAnswer !== null
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  } transition-colors duration-200`}
                >
                  {answerSubmitted ? "Answer Submitted" : "Submit Answer"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right side - Timer and statistics */}
        <div>
          <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg transition-colors duration-200">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white transition-colors duration-200">
                Quiz Progress
              </h3>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 transition-colors duration-200">
              <dl>
                <div className="bg-gray-50 dark:bg-gray-900 px-4 py-5 sm:px-6 transition-colors duration-200">
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                    Time Remaining
                  </dt>
                  <dd className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white transition-colors duration-200">
                    {formatTime(timeRemaining)}
                  </dd>
                </div>

                <div className="bg-white dark:bg-gray-800 px-4 py-5 sm:px-6 transition-colors duration-200">
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                    Total Participants
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white transition-colors duration-200">
                    {statistics.totalParticipants}
                  </dd>
                </div>

                <div className="bg-gray-50 dark:bg-gray-900 px-4 py-5 sm:px-6 transition-colors duration-200">
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                    Answers Submitted
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white transition-colors duration-200">
                    {statistics.answeredCount} / {statistics.totalParticipants}
                  </dd>
                </div>

                <div className="bg-white dark:bg-gray-800 px-4 py-5 sm:px-6 transition-colors duration-200">
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 transition-colors duration-200">
                    Correct Answers
                  </dt>
                  <dd className="mt-1">
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 transition-colors duration-200">
                      <div
                        className="bg-green-600 h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${statistics.percentCorrect}%` }}
                      ></div>
                    </div>
                    <p className="mt-1 text-xs text-gray-900 dark:text-white transition-colors duration-200">
                      {statistics.percentCorrect}%
                    </p>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActiveQuiz;

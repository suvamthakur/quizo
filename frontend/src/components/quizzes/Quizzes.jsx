import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { quizAPI } from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";

const Quizzes = () => {
  const { user } = useAuth();
  const [completedQuizzes, setCompletedQuizzes] = useState([]);
  const [scheduledQuizzes, setScheduledQuizzes] = useState([]);
  const [loading, setLoading] = useState({
    completed: false,
    scheduled: false,
  });
  const [error, setError] = useState({
    completed: "",
    scheduled: "",
  });

  useEffect(() => {
    if (user) {
      fetchCompletedQuizzes();
      fetchScheduledQuizzes();
    }
  }, [user]);

  const fetchCompletedQuizzes = async () => {
    setLoading((prev) => ({ ...prev, completed: true }));
    setError((prev) => ({ ...prev, completed: "" }));

    try {
      const response = await quizAPI.getCompletedQuizzes();
      if (response.data.success) {
        setCompletedQuizzes(response.data.data);
      } else {
        throw new Error(
          response.data.message || "Failed to fetch completed quizzes"
        );
      }
    } catch (err) {
      console.error("Error fetching completed quizzes:", err);
      setError((prev) => ({
        ...prev,
        completed: err.message || "Failed to load completed quizzes",
      }));
      setCompletedQuizzes([]);
    } finally {
      setLoading((prev) => ({ ...prev, completed: false }));
    }
  };

  const fetchScheduledQuizzes = async () => {
    setLoading((prev) => ({ ...prev, scheduled: true }));
    setError((prev) => ({ ...prev, scheduled: "" }));

    try {
      const response = await quizAPI.getScheduledQuizzes();
      if (response.data.success) {
        setScheduledQuizzes(response.data.data);
      } else {
        throw new Error(
          response.data.message || "Failed to fetch scheduled quizzes"
        );
      }
    } catch (err) {
      console.error("Error fetching scheduled quizzes:", err);
      setError((prev) => ({
        ...prev,
        scheduled: err.message || "Failed to load scheduled quizzes",
      }));
      setScheduledQuizzes([]);
    } finally {
      setLoading((prev) => ({ ...prev, scheduled: false }));
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white transition-colors duration-200 mb-6">
        Quizzes
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 transition-colors duration-200">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white transition-colors duration-200 mb-4">
            Create a Quiz
          </h2>
          <p className="text-gray-600 dark:text-gray-400 transition-colors duration-200 mb-4">
            Create a new quiz with AI-generated questions based on your
            specifications.
          </p>
          <Link
            to="/quizzes/create"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            Create Quiz
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 transition-colors duration-200">
          <h2 className="text-lg font-medium text-gray-900 dark:text-white transition-colors duration-200 mb-4">
            Join a Quiz
          </h2>
          <p className="text-gray-600 dark:text-gray-400 transition-colors duration-200 mb-4">
            Join an existing quiz using a quiz ID provided by the quiz creator.
          </p>
          <Link
            to="/quizzes/join"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            Join Quiz
          </Link>
        </div>
      </div>

      {/* Scheduled Quizzes Section */}
      <div className="mt-8">
        <h2 className="text-xl font-medium text-gray-900 dark:text-white transition-colors duration-200 mb-4">
          My Scheduled Quizzes
        </h2>
        <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg transition-colors duration-200">
          {loading.scheduled ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 dark:border-indigo-400 mx-auto"></div>
              <p className="mt-2 text-gray-500 dark:text-gray-400 transition-colors duration-200">
                Loading scheduled quizzes...
              </p>
            </div>
          ) : error.scheduled ? (
            <div className="p-6 text-center text-red-500 dark:text-red-400 transition-colors duration-200">
              {error.scheduled}
            </div>
          ) : scheduledQuizzes.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 transition-colors duration-200">
                <thead className="bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                    >
                      Quiz ID
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                    >
                      Topic Name
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                    >
                      Questions
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                    >
                      Difficulty
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                    >
                      Time Limit
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                    >
                      Scheduled For
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700 transition-colors duration-200">
                  {scheduledQuizzes.map((quiz) => (
                    <tr key={quiz.quizId}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.quizId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.topicName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.numberOfQuestions}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.difficulty}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.totalTimeLimit}s
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {formatDate(quiz.scheduledFor)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6 text-center text-gray-500 dark:text-gray-400 transition-colors duration-200">
              You don't have any scheduled quizzes.
            </div>
          )}
        </div>
      </div>

      {/* Completed Quizzes Section */}
      <div className="mt-8">
        <h2 className="text-xl font-medium text-gray-900 dark:text-white transition-colors duration-200 mb-4">
          My Completed Quizzes
        </h2>
        <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg transition-colors duration-200">
          {loading.completed ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 dark:border-indigo-400 mx-auto"></div>
              <p className="mt-2 text-gray-500 dark:text-gray-400 transition-colors duration-200">
                Loading completed quizzes...
              </p>
            </div>
          ) : error.completed ? (
            <div className="p-6 text-center text-red-500 dark:text-red-400 transition-colors duration-200">
              {error.completed}
            </div>
          ) : completedQuizzes.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 transition-colors duration-200">
                <thead className="bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                    >
                      Quiz ID
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                    >
                      Topic Name
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                    >
                      Questions
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                    >
                      Difficulty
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
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider transition-colors duration-200"
                    >
                      Completed At
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700 transition-colors duration-200">
                  {completedQuizzes.map((quiz) => (
                    <tr key={quiz.quizId}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.quizId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.topicName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.numberOfQuestions}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.difficulty}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.totalScore}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.correctAnswers}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {quiz.incorrectAnswers}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white transition-colors duration-200">
                        {formatDate(quiz.completedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6 text-center text-gray-500 dark:text-gray-400 transition-colors duration-200">
              You haven't completed any quizzes yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Quizzes;

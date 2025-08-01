import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { quizAPI } from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";

const PreviousQuizzes = () => {
  const { user } = useAuth();
  const [previousQuizzes, setPreviousQuizzes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      fetchPreviousQuizzes();
    }
  }, [user]);

  const fetchPreviousQuizzes = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await quizAPI.getUserQuizQuestions(user._id);
      if (response.data.success) {
        setPreviousQuizzes(response.data.data);
      } else {
        throw new Error(
          response.data.message || "Failed to fetch previous quizzes"
        );
      }
    } catch (err) {
      console.error("Error fetching previous quizzes:", err);
      setError(err.message || "Failed to load previous quizzes");
      setPreviousQuizzes([]);
    } finally {
      setLoading(false);
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  return (
    <div className="bg-app theme-transition">
      <h1 className="text-2xl font-semibold text-primary mb-6">Previous Quizzes</h1>

      {/* Previous Quizzes Section */}
      <div className="mt-4">
        <div className="modern-card overflow-hidden sm:rounded-lg">
          {loading ? (
            <div className="p-6 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary-500 dark:border-primary-400 mx-auto"></div>
              <p className="mt-2 text-secondary">
                Loading previous quizzes...
              </p>
            </div>
          ) : error ? (
            <div className="p-6 text-center text-error-light dark:text-error-dark">
              {error}
            </div>
          ) : previousQuizzes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
              {previousQuizzes.map((quiz) => (
                <Link
                  key={quiz.quizId}
                  to={`/quizzes/previous/${quiz.quizId}`}
                  className="block"
                >
                  <div className="modern-card p-4 h-full hover:shadow-md transition-shadow duration-200">
                    <h3 className="text-lg font-medium text-primary mb-2 truncate">
                      {quiz.title}
                    </h3>
                    <div className="text-sm text-secondary mb-2">
                      Topic: {quiz.topicName}
                    </div>
                    <div className="text-sm text-secondary mb-2">
                      Difficulty: {quiz.difficulty}
                    </div>
                    <div className="text-sm text-secondary mb-2">
                      Completed: {formatDate(quiz.completedAt)}
                    </div>
                    <div className="flex justify-between items-center mt-3">
                      <div className="text-sm font-medium text-primary-600 dark:text-primary-400">
                        Score: {quiz.totalScore}
                      </div>
                      <div className="flex space-x-2">
                        <span className="text-xs px-2 py-1 rounded-full bg-success-light/10 text-success-light dark:bg-success-dark/10 dark:text-success-dark">
                          {quiz.correctAnswers} correct
                        </span>
                        <span className="text-xs px-2 py-1 rounded-full bg-error-light/10 text-error-light dark:bg-error-dark/10 dark:text-error-dark">
                          {quiz.incorrectAnswers} incorrect
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-secondary">
              You don't have any previous quizzes.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PreviousQuizzes;
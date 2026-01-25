import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { quizAPI } from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";

const PreviousQuizDetails = () => {
  const { quizId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quizData, setQuizData] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      fetchQuizDetails();
    }
  }, [user, quizId]);

  const fetchQuizDetails = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await quizAPI.getUserQuizQuestions(user._id);
      if (response.data.success) {
        const quiz = response.data.data.find(q => q.quizId === quizId);
        if (quiz) {
          setQuizData(quiz);
        } else {
          throw new Error("Quiz not found");
        }
      } else {
        throw new Error(
          response.data.message || "Failed to fetch quiz details"
        );
      }
    } catch (err) {
      console.error("Error fetching quiz details:", err);
      setError(err.message || "Failed to load quiz details");
    } finally {
      setLoading(false);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizData && currentQuestionIndex < quizData.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handleBackToQuizzes = () => {
    navigate("/quizzes/previous");
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <h2 className="text-xl font-semibold text-primary">Loading quiz details...</h2>
        <div className="mt-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500 dark:border-primary-400 theme-transition mx-auto"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto text-center py-12">
        <h2 className="text-xl font-semibold text-primary">Error</h2>
        <p className="mt-2 text-error-light dark:text-error-dark theme-transition">
          {error}
        </p>
        <div className="mt-6">
          <button onClick={handleBackToQuizzes} className="modern-button">
            Back to Previous Quizzes
          </button>
        </div>
      </div>
    );
  }

  if (!quizData) {
    return (
      <div className="max-w-3xl mx-auto text-center py-12">
        <h2 className="text-xl font-semibold text-primary">Quiz Not Found</h2>
        <div className="mt-6">
          <button onClick={handleBackToQuizzes} className="modern-button">
            Back to Previous Quizzes
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = quizData.questions[currentQuestionIndex];

  return (
    <div className="max-w-6xl mx-auto py-8">
      {/* Quiz Header */}
      <div className="modern-card overflow-hidden sm:rounded-lg mb-6">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-primary">
            {quizData.title}
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-secondary">
            Completed on {formatDate(quizData.completedAt)}
          </p>
        </div>

        <div className="border-t border-primary-100 dark:border-primary-800 theme-transition">
          <dl>
            <div className="bg-primary-50 dark:bg-primary-900/20 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 theme-transition">
              <dt className="text-sm font-medium text-secondary">
                Topic
              </dt>
              <dd className="mt-1 text-sm text-primary sm:mt-0 sm:col-span-2">
                {quizData.topicName}
              </dd>
            </div>

            <div className="bg-card px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 theme-transition">
              <dt className="text-sm font-medium text-secondary">
                Difficulty
              </dt>
              <dd className="mt-1 text-sm text-primary sm:mt-0 sm:col-span-2">
                {quizData.difficulty}
              </dd>
            </div>

            <div className="bg-primary-50 dark:bg-primary-900/20 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 theme-transition">
              <dt className="text-sm font-medium text-secondary">
                Total Score
              </dt>
              <dd className="mt-1 text-sm text-primary-600 dark:text-primary-400 sm:mt-0 sm:col-span-2 theme-transition">
                {quizData.totalScore}
              </dd>
            </div>

            <div className="bg-card px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 theme-transition">
              <dt className="text-sm font-medium text-secondary">
                Correct Answers
              </dt>
              <dd className="mt-1 text-sm text-success-light dark:text-success-dark sm:mt-0 sm:col-span-2 theme-transition">
                {quizData.correctAnswers}
              </dd>
            </div>

            <div className="bg-primary-50 dark:bg-primary-900/20 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 theme-transition">
              <dt className="text-sm font-medium text-secondary">
                Incorrect Answers
              </dt>
              <dd className="mt-1 text-sm text-error-light dark:text-error-dark sm:mt-0 sm:col-span-2 theme-transition">
                {quizData.incorrectAnswers}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Question Display */}
      <div className="modern-card overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-primary">
            Question {currentQuestionIndex + 1} of {quizData.questions.length}
          </h3>
        </div>

        <div className="border-t border-primary-100 dark:border-primary-800 px-4 py-5 sm:px-6 theme-transition">
          <h4 className="text-xl font-medium text-primary mb-6">
            {currentQuestion.questionText}
          </h4>

          <div className="space-y-4">
            {currentQuestion.options.map((option) => (
              <div
                key={option.optionId}
                className={`p-4 border rounded-lg theme-transition ${
                  option.isCorrect
                    ? "border-success-light bg-success-light/10 dark:bg-success-dark/10 dark:border-success-dark"
                    : option.wasSelected && !option.isCorrect
                    ? "border-error-light bg-error-light/10 dark:bg-error-dark/10 dark:border-error-dark"
                    : "border-primary-200 dark:border-primary-700"
                }`}
              >
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div
                      className={`h-5 w-5 rounded-full border ${
                        option.isCorrect
                          ? "bg-green-500 border-success-light bg-success-light dark:border-success-dark dark:bg-success-dark"
                          : option.wasSelected && !option.isCorrect
                          ? "border-error-light bg-error-light dark:border-error-dark dark:bg-error-dark"
                          : "border-primary-400 dark:border-primary-500"
                      } theme-transition`}
                    ></div>
                  </div>
                  <div className="ml-3 text-sm">
                    <label
                      className={`font-medium ${
                        option.isCorrect
                          ? "text-success-light dark:text-success-dark"
                          : option.wasSelected && !option.isCorrect
                          ? "text-error-light dark:text-error-dark"
                          : "text-primary"
                      } theme-transition`}
                    >
                      {option.optionText}
                    </label>
                    {option.wasSelected && (
                      <span className="text-xl font-bold text-blue-600 dark:text-blue-400 ml-2 px-2 py-1 rounded-full bg-primary-100 dark:bg-primary-800 text-primary-600 dark:text-primary-300">
                        Your answer
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {currentQuestion.explanation && (
            <div className="mt-6 p-4 bg-info-50 dark:bg-info-900/20 rounded-lg theme-transition">
              <h5 className="text-sm font-medium text-info-light dark:text-info-dark mb-1 theme-transition">
                Explanation:
              </h5>
              <p className="text-sm text-info-light dark:text-info-dark theme-transition">
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          <div className="mt-6 flex justify-between">
            <button
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
              className={`modern-button ${
                currentQuestionIndex === 0 ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              Previous Question
            </button>
            <button
              onClick={handleBackToQuizzes}
              className="modern-button bg-gray-500 hover:bg-gray-600 dark:bg-gray-600 dark:hover:bg-gray-700"
            >
              Back to Quizzes
            </button>
            <button
              onClick={handleNextQuestion}
              disabled={currentQuestionIndex === quizData.questions.length - 1}
              className={`modern-button ${
                currentQuestionIndex === quizData.questions.length - 1
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
            >
              Next Question
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreviousQuizDetails;
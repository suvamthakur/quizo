import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizAPI } from '../../utils/api';

const JoinQuiz = () => {
  const navigate = useNavigate();
  const [quizId, setQuizId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!quizId.trim()) {
        throw new Error('Quiz ID is required');
      }

      const response = await quizAPI.joinQuiz(quizId.trim());

      if (response.data.success) {
        // Navigate to waiting room with quiz data
        navigate(`/quizzes/waiting-room/${quizId}`, { 
          state: { quizData: response.data.data } 
        });
      } else {
        throw new Error(response.data.message || 'Failed to join quiz');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white transition-colors duration-200 mb-6">
        Join a Quiz
      </h1>

      <div className="bg-white dark:bg-gray-800 shadow sm:rounded-lg transition-colors duration-200">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white transition-colors duration-200">
            Enter Quiz ID
          </h3>
          <div className="mt-2 max-w-xl text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">
            <p>Enter the Quiz ID provided by the quiz creator to join a quiz.</p>
          </div>

          {error && (
            <div className="mt-4 rounded-md bg-red-50 dark:bg-red-900 p-4 transition-colors duration-200">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-400 dark:text-red-300 transition-colors duration-200"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800 dark:text-red-200 transition-colors duration-200">
                    {error}
                  </h3>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5">
            <div className="w-full sm:max-w-xs">
              <label htmlFor="quizId" className="sr-only">
                Quiz ID
              </label>
              <input
                type="text"
                name="quizId"
                id="quizId"
                value={quizId}
                onChange={(e) => setQuizId(e.target.value)}
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200"
                placeholder="Enter Quiz ID"
                required
              />
            </div>
            <div className="mt-5 flex">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Joining...
                  </>
                ) : (
                  'Join Quiz'
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/quizzes')}
                className="ml-3 bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default JoinQuiz;
import { useState } from 'react';
import { Link } from 'react-router-dom';

const Quizzes = () => {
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
            Create a new quiz with AI-generated questions based on your specifications.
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

      {/* My Quizzes section - can be expanded later */}
      <div className="mt-8">
        <h2 className="text-xl font-medium text-gray-900 dark:text-white transition-colors duration-200 mb-4">
          My Quizzes
        </h2>
        <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md transition-colors duration-200">
          <div className="p-6 text-center text-gray-500 dark:text-gray-400 transition-colors duration-200">
            Your created quizzes will appear here.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Quizzes;
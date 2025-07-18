import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useState, useEffect } from "react";
import { quizAPI } from "../../utils/api";

const Dashboard = () => {
  const { user, loading, error, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalParticipated: 0,
    totalCreated: 0,
    averageScore: 0,
    totalQuestionsAnswered: 0,
    correctAnswers: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    if (user) {
      fetchUserStats();
    }
  }, [user]);

  const fetchUserStats = async () => {
    setLoadingStats(true);
    setStatsError("");

    try {
      const response = await quizAPI.getUserStats();

      if (response.data.success) {
        const { stats, recentActivity } = response.data.data;
        setStats(stats);
        setRecentActivity(recentActivity || []);
      } else {
        throw new Error("Failed to fetch user statistics");
      }
    } catch (err) {
      console.error("Error fetching user stats:", err);
      setStatsError("Failed to load statistics. Please try again later.");
      // Set default values in case of error
      setStats({
        totalParticipated: 0,
        totalCreated: 0,
        averageScore: 0,
        totalQuestionsAnswered: 0,
        correctAnswers: 0,
      });
      setRecentActivity([]);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-900 transition-colors duration-200">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 dark:border-indigo-400 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 transition-colors duration-200">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <nav className="bg-indigo-600 dark:bg-indigo-800 shadow-md transition-colors duration-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between">
            <div className="flex">
              <div className="flex flex-shrink-0 items-center">
                <h1 className="text-white text-xl font-bold">Quiz App</h1>
              </div>
            </div>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <button
                  onClick={handleLogout}
                  className="relative inline-flex items-center rounded-md border border-transparent bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 shadow-sm hover:bg-indigo-50 dark:hover:bg-gray-700 transition-colors duration-200"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="py-10">
        <header>
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-gray-900 dark:text-white transition-colors duration-200">
              Dashboard
            </h1>
          </div>
        </header>
        <main>
          <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
            <div className="px-4 py-8 sm:px-0">
              <div className="rounded-lg border-4 border-dashed border-gray-200 dark:border-gray-700 p-4 text-center transition-colors duration-200">
                {error ? (
                  <p className="text-red-500 dark:text-red-400 transition-colors duration-200">
                    {error}
                  </p>
                ) : user ? (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white transition-colors duration-200">
                      Welcome, {user.username}!
                    </h2>
                    <p className="mt-2 text-gray-600 dark:text-gray-400 transition-colors duration-200">
                      {user.email}
                    </p>

                    <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Quiz Statistics Card */}
                      <div className="rounded-lg bg-white dark:bg-gray-800 p-6 shadow transition-colors duration-200">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white transition-colors duration-200">
                          Quiz Statistics
                        </h3>
                        {loadingStats ? (
                          <div className="mt-4 flex justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 dark:border-indigo-400"></div>
                          </div>
                        ) : statsError ? (
                          <div className="mt-4 text-center text-red-500 dark:text-red-400">
                            {statsError}
                          </div>
                        ) : (
                          <div className="mt-4 grid grid-cols-2 gap-4">
                            <div className="bg-indigo-50 dark:bg-indigo-900/30 p-4 rounded-lg text-center">
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Quizzes Participated
                              </p>
                              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                                {stats.totalParticipated}
                              </p>
                            </div>
                            <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-lg text-center">
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Quizzes Created
                              </p>
                              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                {stats.totalCreated}
                              </p>
                            </div>
                            <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg text-center">
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Avg. Score
                              </p>
                              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                {stats.averageScore}%
                              </p>
                            </div>
                            <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg text-center">
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Correct Answers
                              </p>
                              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {stats.correctAnswers}/{stats.totalQuestionsAnswered}
                              </p>
                            </div>
                          </div>
                        )}
                        <button
                          className="mt-4 inline-flex items-center rounded-md border border-transparent bg-indigo-600 dark:bg-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors duration-200"
                          onClick={() => navigate("/quizzes")}
                        >
                          Browse Quizzes
                        </button>
                      </div>

                      {/* Recent Activity Card */}
                      <div className="rounded-lg bg-white dark:bg-gray-800 p-6 shadow transition-colors duration-200">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white transition-colors duration-200">
                          Recent Activity
                        </h3>
                        {loadingStats ? (
                          <div className="mt-4 flex justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 dark:border-indigo-400"></div>
                          </div>
                        ) : statsError ? (
                          <div className="mt-4 text-center text-red-500 dark:text-red-400">
                            {statsError}
                          </div>
                        ) : recentActivity.length > 0 ? (
                          <div className="mt-4 space-y-3">
                            {recentActivity.map((activity, index) => (
                              <div
                                key={index}
                                className="border-b border-gray-200 dark:border-gray-700 pb-3 last:border-0 last:pb-0"
                              >
                                <p className="font-medium text-gray-800 dark:text-gray-200">
                                  {activity.quizTitle}
                                </p>
                                <div className="flex justify-between items-center mt-1">
                                  <span className="text-sm text-gray-500 dark:text-gray-400">
                                    Score: {activity.score}%
                                  </span>
                                  <span className="text-xs text-gray-400 dark:text-gray-500">
                                    {new Date(
                                      activity.completedAt
                                    ).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="mt-4">
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                              <p>No recent quiz activity</p>
                              <p className="text-sm mt-2">
                                Join a quiz to see your results here
                              </p>
                            </div>
                          </div>
                        )}
                        <div className="flex space-x-4 mt-4">
                          <button
                            className="flex-1 inline-flex justify-center items-center rounded-md border border-transparent bg-indigo-600 dark:bg-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors duration-200"
                            onClick={() => navigate("/create-quiz")}
                          >
                            Create Quiz
                          </button>
                          <button
                            className="flex-1 inline-flex justify-center items-center rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors duration-200"
                            onClick={() => navigate("/quizzes")}
                          >
                            Join Quiz
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-600 dark:text-gray-400 transition-colors duration-200">
                    No user data available
                  </p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;

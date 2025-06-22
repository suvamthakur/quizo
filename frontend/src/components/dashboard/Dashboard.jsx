import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const Dashboard = () => {
  const { user, loading, error, logout } = useAuth();
  const navigate = useNavigate();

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

                    <div className="mt-8">
                      <div className="rounded-lg bg-white dark:bg-gray-800 p-6 shadow transition-colors duration-200">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white transition-colors duration-200">
                          Create a Quiz
                        </h3>
                        <p className="mt-2 text-gray-600 dark:text-gray-400 transition-colors duration-200">
                          Create a new quiz with custom questions and settings.
                        </p>
                        <button
                          className="mt-4 inline-flex items-center rounded-md border border-transparent bg-indigo-600 dark:bg-indigo-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors duration-200"
                          onClick={() => navigate("/create-quiz")}
                        >
                          Create Quiz
                        </button>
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

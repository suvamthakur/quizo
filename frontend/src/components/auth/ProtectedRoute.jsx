import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-900 transition-colors duration-200">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 dark:border-indigo-400 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400 transition-colors duration-200">
            Verifying authentication...
          </p>
        </div>
      </div>
    );
  }

  // Check if user is authenticated and email is verified
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Get user data from localStorage to check email verification status
  const userData = JSON.parse(localStorage.getItem("user") || "{}");
  const isEmailVerified = userData?.isEmailVerified;

  // If email is not verified, redirect to login with a message
  if (!isEmailVerified) {
    return <Navigate to="/login" state={{ message: "Please verify your email before accessing the dashboard." }} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;

import { useState } from "react";
import { Link } from "react-router-dom";
import { authAPI } from "../../utils/api";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await authAPI.forgotPassword({ email });
      if (response.data.success) {
        setSuccess(true);
      } else {
        setError(response.data.message || "Failed to send OTP");
      }
    } catch (err) {
      setError(err.response?.data?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-app py-12 px-4 sm:px-6 lg:px-8 theme-transition">
      <div className="w-full max-w-md space-y-8 modern-card p-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-primary">
            Forgot Password
          </h2>
          <p className="mt-2 text-center text-sm text-secondary">
            Enter your email address and we'll send you an OTP to reset your password
          </p>
        </div>

        {error && (
          <div className="rounded-md bg-error-50 dark:bg-error-900/30 p-4 theme-transition">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-error-light dark:text-error-dark theme-transition">
                  {error}
                </h3>
              </div>
            </div>
          </div>
        )}

        {success ? (
          <div className="rounded-md bg-success-50 dark:bg-success-900/30 p-4 theme-transition">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-success-light dark:text-success-dark theme-transition">
                  OTP sent successfully! Please check your email.
                </h3>
                <div className="mt-4">
                  <Link
                    to="/verify-otp"
                    state={{ email }}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 theme-transition"
                  >
                    Verify OTP
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-secondary mb-1">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="modern-input w-full"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed theme-transition"
              >
                {loading ? "Sending..." : "Send OTP"}
              </button>
            </div>

            <div className="text-center">
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 theme-transition"
              >
                Back to login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
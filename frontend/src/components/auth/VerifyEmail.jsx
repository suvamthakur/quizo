import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authAPI } from "../../utils/api";
import { useAuth } from "../../contexts/AuthContext";

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    email: location.state?.email || "",
    otp: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  // Redirect if no email is provided
  useEffect(() => {
    if (!formData.email) {
      navigate("/register");
    }
  }, [formData.email, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await authAPI.verifyEmail(formData);
      if (response.data.success) {
        setSuccess(true);
        // Store token and user data
        localStorage.setItem("token", response.data.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.data.user));
        // Redirect to dashboard after a short delay
        setTimeout(() => {
          navigate("/dashboard");
        }, 2000);
      } else {
        setError(response.data.message || "Failed to verify email");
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
            Verify Your Email
          </h2>
          <p className="mt-2 text-center text-sm text-secondary">
            Enter the OTP sent to your email address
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
                  Email verified successfully! Redirecting to dashboard...
                </h3>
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
                value={formData.email}
                onChange={handleChange}
                readOnly
              />
            </div>

            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-secondary mb-1">
                OTP
              </label>
              <input
                id="otp"
                name="otp"
                type="text"
                required
                className="modern-input w-full"
                placeholder="Enter the OTP sent to your email"
                value={formData.otp}
                onChange={handleChange}
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed theme-transition"
              >
                {loading ? "Verifying..." : "Verify Email"}
              </button>
            </div>

            <div className="text-center">
              <p className="text-sm text-secondary">
                Didn't receive the OTP?{" "}
                <Link
                  to="/register"
                  className="font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 theme-transition"
                >
                  Try again
                </Link>
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
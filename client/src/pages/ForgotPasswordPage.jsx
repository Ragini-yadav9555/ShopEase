import { useState } from "react";
import { Link } from "react-router-dom";
import { FiMail, FiArrowLeft } from "react-icons/fi";
import toast from "react-hot-toast";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a full implementation this would call /api/auth/forgot-password
    setSubmitted(true);
    toast.success("If that email exists, a reset link has been sent.");
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="card p-8 text-center">
          <FiMail size={48} className="mx-auto text-primary-600 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Forgot Password?</h1>
          <p className="text-gray-500 text-sm mb-6">
            Enter your email and we'll send you a reset link.
          </p>

          {submitted ? (
            <div className="bg-green-50 text-green-700 rounded-lg p-4 mb-4 text-sm">
              Check your inbox for a password reset link.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                  required
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                Send Reset Link
              </button>
            </form>
          )}

          <Link
            to="/login"
            className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 mt-4"
          >
            <FiArrowLeft size={14} /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

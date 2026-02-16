// ForgotPasswordForm.jsx
import { useState } from "react";
import { FaArrowLeft } from "react-icons/fa";
import { Link } from "react-router-dom";

const ForgotPasswordForm = () => {
    const [email, setEmail] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulate API call
        try {
            // Add your password reset logic here
            await new Promise((resolve) => setTimeout(resolve, 1500));
            setIsSubmitted(true);
        } catch (error) {
            console.error("Password reset error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isSubmitted) {
        return (
            <div className="w-full max-w-md text-white text-center">
                <h3 className="text-2xl font-bold mb-4">Check Your Email</h3>
                <p className="mb-6 text-gray-300">
                    We've sent a password reset link to <br />
                    <span className="font-semibold text-blue-300">{email}</span>
                </p>
                <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-200 transition-colors"
                >
                    <FaArrowLeft size={14} />
                    Back to Login
                </Link>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="w-full max-w-md space-y-6">
            <div>
                <label
                    htmlFor="email"
                    className="block text-white text-sm font-medium mb-2"
                >
                    Email Address
                </label>
                <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="Enter your email"
                />
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
            >
                {isLoading ? (
                    <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Sending...
                    </>
                ) : (
                    "Send Reset Link"
                )}
            </button>

            <div className="text-center">
                <Link
                    to="/login"
                    className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-200 transition-colors text-sm"
                >
                    <FaArrowLeft size={12} />
                    Back to Login
                </Link>
            </div>
        </form>
    );
};

export default ForgotPasswordForm;

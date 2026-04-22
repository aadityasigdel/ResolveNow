import { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { FaArrowLeft } from "react-icons/fa";
import { Link } from "react-router-dom";
import usePostData from "../../../../hooks/PostData.js";

const ForgotPasswordForm = () => {
    const [email, setEmail] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const { postData, responseError } = usePostData();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLoading) return;

        setIsLoading(true);

        try {
            const res = await postData(
                import.meta.env.VITE_API_BASE_URL + "/auth/forgotpassword",
                { email },
            );

            if (res?.success) {
                setIsSubmitted(true);
                toast.success(`Reset link sent to ${email}`);
            } else {
                toast.error("Unable to send reset link right now. Please try again.");
            }
        } catch (err) {
            toast.error("Server error. Try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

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
                <label className="block text-white text-sm font-medium mb-2">
                    Email Address
                </label>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
                    placeholder="Enter your email"
                />
            </div>

            

            <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r cursor-pointer from-[#0EA5E9] to-[#6D28D9] hover:bg-blue-700 disabled:bg-blue-800 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2"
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
                    className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-200 text-sm"
                >
                    <FaArrowLeft size={12} />
                    Back to Login
                </Link>
            </div>
        </form>
    );
};

export default ForgotPasswordForm;

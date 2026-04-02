import { useEffect, useState } from "react";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import usePostData from "../../../../hooks/PostData.js";
import {
    loginFailure,
    loginStart,
    loginSuccess,
} from "../../../../Store/AuthSlice";
import Button from "../../../../components/ui/Button";
import Checkbox from "../../../../components/ui/Checkbox";
import Divider from "../../../../components/ui/Divider";
import InputField from "../../../../components/ui/InputField";
import AuthHeader from "./AuthHeader";
import SocialLogin from "./SocialLogin";
import { toast } from "react-hot-toast";
import axios from "axios";

const LoginForm = () => {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { postData, loading, responseError, result } = usePostData();
    const { isAuthenticated, user, error } = useSelector((state) => state.auth);
    const [showErrorPopup, setShowErrorPopup] = useState(false);
    const [isUnverified, setIsUnverified] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);

    useEffect(() => {
        if (error) {
            toast.error(error);
        }
    }, [error]);

    // Handle email verification from URL
    useEffect(() => {
        const queryParams = new URLSearchParams(location.search);
        const verified = queryParams.get("verified");
        const token = queryParams.get("token");

        if (verified === "true" && token) {
            const verifyEmail = async () => {
                try {
                    const response = await axios.get(
                        `${import.meta.env.VITE_API_BASE_URL}/auth/verify-email/${token}`,
                    );
                    if (response.data.success) {
                        toast.success(
                            "Email verified successfully! You can now log in.",
                        );
                        // Clean up URL
                        navigate("/login", { replace: true });
                    }
                } catch (err) {
                    toast.error(
                        err.response?.data?.message ||
                            "Verification failed or link expired.",
                    );
                }
            };
            verifyEmail();
        }
    }, [location, navigate]);

    // Handle input change
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Handle form submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        dispatch(loginStart());
        await postData(
            import.meta.env.VITE_API_BASE_URL + "/auth/login",
            formData,
        );
    };

    // Handle login result
    useEffect(() => {
        if (result?.success && result.token) {
            setIsUnverified(false);
            dispatch(
                loginSuccess({
                    token: result.token,
                    user: result.user,
                }),
            );
        } else if (responseError) {
            if (responseError.includes("verify your email")) {
                setIsUnverified(true);
            } else {
                setIsUnverified(false);
                dispatch(loginFailure(responseError));
            }
        }
    }, [result, responseError, dispatch]);

    const handleResendVerification = async () => {
        if (!formData.email) {
            toast.error("Please enter your email address first.");
            return;
        }
        setResendLoading(true);
        try {
            await axios.post(
                import.meta.env.VITE_API_BASE_URL + "/auth/resend-verification",
                { email: formData.email },
            );
            toast.success("Verification email sent! Please check your inbox.");
        } catch {
            toast.error("Failed to resend. Please try again.");
        } finally {
            setResendLoading(false);
        }
    };

    const handeleNavigation = () => {
        navigate("/forgotpassword");
    };
    // Redirect based on role safely
    useEffect(() => {
        if (isAuthenticated && user) {
            switch (user.role) {
                case "admin":
                    navigate("/admin/dashboard");
                    break;
                case "organization":
                    navigate("/org/dashboard");
                    break;
                default:
                    navigate("/home");
            }
        }
    }, [isAuthenticated, user, navigate]);

    return (
        <div className="w-full max-w-md flex flex-col justify-center items-center px-6">
            <AuthHeader
                title="Welcome Back"
                subtitle="Enter your correct credentials to access"
            />

            <form onSubmit={handleSubmit} className="w-full">
                <InputField
                    label="Email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    icon={<FaEnvelope />}
                    onChange={handleChange}
                    required
                />

                <div className="relative">
                    <InputField
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Enter your password"
                        icon={<FaLock />}
                        onChange={handleChange}
                        required
                    />

                    <span
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-[38px] cursor-pointer text-gray-400 hover:text-white"
                    >
                        {showPassword ? "Hide" : "Show"}
                    </span>
                </div>

                <div className="flex items-center justify-between mb-6 mt-6 text-sm">
                    <Checkbox label="Remember me" />
                    <a
                        onClick={handeleNavigation}
                        className="text-blue-400 hover:text-blue-300 cursor-pointer"
                    >
                        Forgot Password?
                    </a>
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    disabled={loading}
                >
                    {loading ? "Signing in..." : "Sign In"}
                </Button>

                {/* Unverified email banner */}
                {isUnverified && (
                    <div className="mt-4 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl text-center">
                        <p className="text-yellow-300 text-sm mb-3">
                            📧 Please verify your email before logging in.
                        </p>
                        <button
                            type="button"
                            onClick={handleResendVerification}
                            disabled={resendLoading}
                            className="text-sm px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 rounded-lg transition disabled:opacity-50"
                        >
                            {resendLoading
                                ? "Sending..."
                                : "Resend verification email"}
                        </button>
                    </div>
                )}

                <Divider />
                <SocialLogin />

                <div className="mt-6 text-center text-sm">
                    <p className="text-gray-400">
                        Don't have an account?{" "}
                        <a
                            href="/register"
                            className="text-blue-400 hover:text-blue-300 font-medium"
                        >
                            Sign Up
                        </a>
                    </p>
                </div>
            </form>
        </div>
    );
};

export default LoginForm;

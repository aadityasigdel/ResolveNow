import { useEffect, useState } from "react";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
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

const LoginForm = () => {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { postData, loading, responseError, result } = usePostData();
    const { isAuthenticated, user, error } = useSelector((state) => state.auth);
    const [showErrorPopup, setShowErrorPopup] = useState(false);

    useEffect(() => {
        if (error) {
            setShowErrorPopup(true);
        }
    }, [error]);

    // Handle input change
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Handle form submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        dispatch(loginStart());
        await postData(import.meta.env.VITE_API_BASE_URL + "/auth/login", formData);
    };

    // Handle login result
    useEffect(() => {
        if (result?.success && result.token) {
            dispatch(
                loginSuccess({
                    token: result.token,
                    user: result.user,
                }),
            );
        } else if (responseError) {
            dispatch(loginFailure(responseError));
        }
    }, [result, responseError, dispatch]);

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

                <InputField
                    label="Password"
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    icon={<FaLock />}
                    onChange={handleChange}
                    required
                />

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

                {error && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50">
                        <div className="bg-[#1B1C4A] border border-red-500/30 rounded-xl p-6 w-80 text-center shadow-xl">
                            <h2 className="text-xl font-semibold text-red-400 mb-3">
                                ❌Login Failed
                            </h2>

                            <p className="text-gray-300 text-sm mb-5">
                                {error}
                            </p>

                            <button
                                onClick={() => window.location.reload()}
                                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm transition w-full"
                            >
                                Close
                            </button>
                        </div>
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

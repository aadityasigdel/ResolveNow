import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ResetImg from "../../../assets/Login/LoginImg.png";
import PasswordStrengthMeter from "../../../features/auth/components/Resetpassword/PasswordStrengthMeter";
import PasswordInput from "../../../features/auth/components/Resetpassword/ResetpasswordInput";
import { usePasswordStrength } from "../../../features/auth/components/Resetpassword/UsePasswordStrength";
import Navbar from "../../../features/landing/components/Landing/Navbar";
import usePostData from "../../../hooks/PostData.js";

const ResetPasswordPage = () => {
    const [params] = useSearchParams();
    const token = params.get("token");
    const navigate = useNavigate();
    const { postData } = usePostData();

    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: "",
    });
    const [showPassword, setShowPassword] = useState({
        password: false,
        confirm: false,
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    const passwordStrength = usePasswordStrength(formData.password);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (message.text) setMessage({ type: "", text: "" });
    };

    const toggleShowPassword = (field) =>
        setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));

    const validatePassword = () => {
        const { password, confirmPassword } = formData;
        if (password !== confirmPassword)
            return (
                setMessage({ type: "error", text: "Passwords do not match" }),
                false
            );
        if (!password)
            return (
                setMessage({ type: "error", text: "Password is required" }),
                false
            );
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validatePassword()) return;
        setLoading(true);

        try {
            await postData(import.meta.env.VITE_API_BASE_URL + "/auth/resetpassword", {
                token,
                newPassword: formData.password,
            });
            setMessage({
                type: "success",
                text: "Password reset successful! Redirecting...",
            });
            setTimeout(() => navigate("/login"), 2000);
        } catch (error) {
            setMessage({
                type: "error",
                text:
                    error?.response?.data?.message || "Invalid or expired link",
            });
        } finally {
            setLoading(false);
        }
    };

    if (!token)
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0F172A]">
                <Navbar />
                <div className="container mx-auto px-4 py-16">
                    <div className="max-w-md mx-auto bg-red-500/10 border border-red-500/20 rounded-lg p-6 text-center">
                        <p className="text-red-400">Invalid reset link</p>
                    </div>
                </div>
            </div>
        );

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0F172A]">
            <Navbar />
            <div className="container mx-auto px-4 py-16">
                <div className="flex flex-col lg:flex-row max-w-6xl mx-auto rounded-2xl overflow-hidden shadow-2xl">
                    {/* LEFT */}
                    <div className="lg:w-1/2 bg-gradient-to-br from-[#1E1B4B] to-[#4F33B3] p-10 flex flex-col items-center justify-center gap-6">
                        <img
                            src={ResetImg}
                            alt="Reset Password"
                            className="w-full max-w-[380px] rounded-xl"
                        />
                        <h1 className="text-4xl font-bold text-white">
                            Reset Password
                        </h1>
                        <p className="text-blue-300 text-xl">
                            Choose a new password
                        </p>
                    </div>

                    <div className="lg:w-1/2 bg-gradient-to-br from-[#1E1B4B] to-[#4F33B3] p-10">
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-6 max-w-md mx-auto"
                        >
                            <PasswordInput
                                label="New Password"
                                name="password"
                                value={formData.password}
                                show={showPassword.password}
                                toggle={() => toggleShowPassword("password")}
                                onChange={handleChange}
                            />
                            {formData.password && (
                                <PasswordStrengthMeter
                                    score={passwordStrength.score}
                                />
                            )}
                            <PasswordInput
                                label="Confirm Password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                show={showPassword.confirm}
                                toggle={() => toggleShowPassword("confirm")}
                                onChange={handleChange}
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold transition-colors"
                            >
                                {loading ? "Resetting..." : "Reset Password"}
                            </button>
                            {message.text && (
                                <div
                                    className={`text-center p-3 rounded ${message.type === "success"
                                            ? "bg-green-500/10 text-green-400 border border-green-500/20"
                                            : "bg-red-500/10 text-red-400 border border-red-500/20"
                                        }`}
                                >
                                    {message.text}
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;

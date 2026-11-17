import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useNavigate, useSearchParams } from "react-router-dom";
import ResetImg from "../../../assets/Login/LoginImg.png";
import usePostData from "../../../hooks/PostData.js";
import Navbar from "../../landing/ui/Landing/Navbar";
import PasswordStrengthMeter from "../ui/Resetpassword/PasswordStrengthMeter";
import PasswordInput from "../ui/Resetpassword/ResetpasswordInput";
import { usePasswordStrength } from "../ui/Resetpassword/UsePasswordStrength";
import Button from "../../../shared/ui/Button";

const ResetPasswordPage = () => {
    const [params] = useSearchParams();
    const token = params.get("token");
    const navigate = useNavigate();
    const { postData, responseError } = usePostData();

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
        if (!password) {
            toast.error("Password is required");
            return false;
        }
        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validatePassword()) return;
        setLoading(true);

        try {
            const res = await postData(import.meta.env.VITE_API_BASE_URL + "/auth/resetpassword", {
                token,
                newPassword: formData.password,
            });

            if (!res?.success) {
                return;
            }

            toast.success("Password reset successful! Redirecting...");
            setTimeout(() => navigate("/login"), 2000);
        } catch (error) {
            toast.error(error?.response?.data?.message || "Invalid or expired link");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    if (!token)
        return (
            <div className="min-h-screen bg-paper">
                <Navbar />
                <div className="container mx-auto px-4 py-16">
                    <div className="max-w-md mx-auto bg-status-danger border border-status-danger-border rounded-lg p-6 text-center">
                        <p className="font-ui text-status-danger-text">Invalid reset link</p>
                    </div>
                </div>
            </div>
        );

    return (
        <div className="min-h-screen bg-paper">
            <Navbar />
            <div className="container mx-auto px-4 py-6 sm:py-8 md:py-16">
                <div className="flex flex-col lg:flex-row max-w-6xl mx-auto rounded-2xl overflow-hidden shadow-xl border border-line">

                    <div className="lg:w-1/2 bg-ink p-6 sm:p-8 md:p-10 flex flex-col items-center justify-center gap-6">
                        <img
                            src={ResetImg}
                            alt="Reset Password"
                            className="w-full max-w-[380px] rounded-xl"
                        />
                        <h1 className="font-display text-4xl font-semibold text-paper">
                            Reset Password
                        </h1>
                        <p className="font-ui text-rust text-xl">
                            Choose a new password
                        </p>
                    </div>

                    <div className="lg:w-1/2 bg-surface p-6 sm:p-8 md:p-10">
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
                            <Button
                                type="submit"
                                variant="primary"
                                fullWidth
                                disabled={loading}
                            >
                                {loading ? "Resetting..." : "Reset Password"}
                            </Button>

                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;

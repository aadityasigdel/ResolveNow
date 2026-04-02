import { useState } from "react";
import { Eye, EyeOff, Save } from "lucide-react";
import InputField from "../../../../components/ui/InputField";
import Button from "../../../../components/ui/Button";
import { toast } from "react-hot-toast";

export default function SecuritySettingsForm({ token }) {
    const [passwordData, setPasswordData] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordError, setPasswordError] = useState("");
    const [passwordMessage, setPasswordMessage] = useState("");
    
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData((prev) => ({ ...prev, [name]: value }));
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordError("");
        setPasswordMessage("");

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return toast.error("New passwords do not match.");
        }

        if (passwordData.newPassword.length < 6) {
            return toast.error("New password must be at least 6 characters.");
        }

        try {
            setPasswordLoading(true);

            const response = await fetch(
                import.meta.env.VITE_API_BASE_URL + "/api/user/change-password",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        oldPassword: passwordData.oldPassword,
                        newPassword: passwordData.newPassword,
                    }),
                },
            );

            const data = await response.json();

            if (!response.ok) {
                const errorMessage = data?.message || "Password update failed";
                setPasswordError(errorMessage);
                throw new Error(errorMessage);
            }

            const successMessage = "Security Settings updated successfully!";
            setPasswordMessage(successMessage);
            toast.success(successMessage);
            setPasswordData({
                oldPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
        } catch (error) {
            toast.error(error.message);
        } finally {
            setPasswordLoading(false);
        }
    };

    return (
        <div className="bg-[#1B1C4A]/40 backdrop-blur-sm rounded-2xl border border-white/10 shadow-xl overflow-hidden mt-8">
            <div className="relative px-8 pt-8 pb-6 border-b border-white/10">
                <h2 className="text-xl font-bold text-white">
                    Security Settings
                </h2>
                <p className="text-gray-400 text-sm mt-1">
                    Update your account password
                </p>
            </div>

            {passwordError && (
                <div className="px-8 pt-6 text-red-400">
                    {passwordError}
                </div>
            )}
            {passwordMessage && (
                <div className="px-8 pt-6 text-green-400">
                    {passwordMessage}
                </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="p-8">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="md:col-span-2 relative">
                        <InputField
                            label="Current Password"
                            name="oldPassword"
                            type={showOldPassword ? "text" : "password"}
                            value={passwordData.oldPassword}
                            onChange={handlePasswordChange}
                            placeholder="Enter current password"
                        />

                        <button
                            type="button"
                            onClick={() => setShowOldPassword(!showOldPassword)}
                            className="absolute right-3 top-[38px] cursor-pointer text-gray-400 hover:text-white"
                        >
                            {showOldPassword ? (
                                <EyeOff className="h-5 w-5" />
                            ) : (
                                <Eye className="h-5 w-5" />
                            )}
                        </button>
                    </div>

                    <div className="relative">
                        <InputField
                            label="New Password"
                            name="newPassword"
                            type={showNewPassword ? "text" : "password"}
                            value={passwordData.newPassword}
                            onChange={handlePasswordChange}
                            placeholder="Enter new password"
                        />

                        <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-[38px] cursor-pointer text-gray-400 hover:text-white"
                        >
                            {showNewPassword ? (
                                <EyeOff className="h-5 w-5" />
                            ) : (
                                <Eye className="h-5 w-5" />
                            )}
                        </button>
                    </div>
                    <div className="relative">
                        <InputField
                            label="Confirm New Password"
                            name="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            value={passwordData.confirmPassword}
                            onChange={handlePasswordChange}
                            placeholder="Confirm new password"
                        />

                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-[38px] cursor-pointer text-gray-400 hover:text-white"
                        >
                            {showConfirmPassword ? (
                                <EyeOff className="h-5 w-5" />
                            ) : (
                                <Eye className="h-5 w-5" />
                            )}
                        </button>
                    </div>
                </div>

                <div className="pt-8 mt-8 border-t border-white/10">
                    <Button
                        type="submit"
                        disabled={
                            passwordLoading ||
                            !passwordData.oldPassword ||
                            !passwordData.newPassword
                        }
                        className="w-full flex items-center justify-center gap-2"
                    >
                        {passwordLoading ? (
                            "Updating Password..."
                        ) : (
                            <>
                                <Save className="h-4 w-4" />
                                Update Password
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}

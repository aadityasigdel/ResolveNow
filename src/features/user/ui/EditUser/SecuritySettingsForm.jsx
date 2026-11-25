import { Eye, EyeOff, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import usePutData from "../../../../hooks/PutData.js";
import Button from "../../../../shared/ui/Button";
import InputField from "../../../../shared/ui/InputField";

export default function SecuritySettingsForm({ token }) {
    const {
        putData,
        loading: passwordLoading,
        responseError,
        result: updateResult,
    } = usePutData();

    const [passwordData, setPasswordData] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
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
            return toast.error(
                "Confirm password do not match..",
            );
        }

        if (passwordData.newPassword.length < 6) {
            return toast.error("New password must be at least 6 characters.");
        }

        await putData(
            import.meta.env.VITE_API_BASE_URL + "/api/user/change-password",
            {
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword,
            },
            token,
        );
    };

    useEffect(() => {
        if (responseError) {
            const message =
                typeof responseError === "string"
                    ? responseError
                    : responseError?.message || "Something went wrong";

            setPasswordError(message);
            setPasswordMessage("");
            toast.error(message);

            return;
        }

        if (updateResult?.success) {
            toast.success("Security settings updated successfully!");

            setPasswordError("");
            setPasswordMessage("Security settings updated successfully!");

            setPasswordData({
                oldPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
        }
    }, [updateResult, responseError]);

    return (
        <div className="panel mt-8">
            <div className="px-8 pt-8 pb-6 divider-b">
                <h2 className="section-title text-xl mb-0">
                    Security Settings
                </h2>
                <p className="text-secondary text-sm mt-1">
                    Update your account password
                </p>
            </div>

            {passwordError && (
                <div className="px-8 pt-6 form-error">{passwordError}</div>
            )}
            {passwordMessage && (
                <div className="px-8 pt-6 text-sm text-status-success-text">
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
                            className="icon-button absolute right-3 top-[38px]"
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
                            className="icon-button absolute right-3 top-[38px]"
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
                            onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                            }
                            className="icon-button absolute right-3 top-[38px]"
                        >
                            {showConfirmPassword ? (
                                <EyeOff className="h-5 w-5" />
                            ) : (
                                <Eye className="h-5 w-5" />
                            )}
                        </button>
                    </div>
                </div>

                <div className="pt-8 mt-8 border-t border-border">
                    <Button
                        type="submit"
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

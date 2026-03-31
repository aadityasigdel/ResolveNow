import { Camera, Save, UserCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginSuccess } from "../../Store/AuthSlice";
import { useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import InputField from "../../components/ui/InputField";
import useFetchData from "../../hooks/FetchData.js";
import { toast } from "react-hot-toast";

export default function EditUser() {
    const token = useSelector((state) => state.auth.token);
    const users = useSelector((state) => state.auth.user);
    const userId = users?.user_id;
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const [formData, setFormData] = useState({
        name: "",
        contactNumber: "",
        address: "",
        avatar: null, 
        bio: "",
        orgType: "",
        orgDescription: "",
    });

    const [avatarPreview, setAvatarPreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [responseError, setResponseError] = useState("");

    // Password states
    const [passwordData, setPasswordData] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
    });
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordError, setPasswordError] = useState("");
    const [passwordMessage, setPasswordMessage] = useState("");

    const { fetchData, result: userData } = useFetchData();

    // Fetch user data
    useEffect(() => {
        if (!token || !userId) return;
        fetchData(`${import.meta.env.VITE_API_BASE_URL}/api/user/${userId}`, token);
    }, [userId, token]);

    // Fill form when data arrives
    useEffect(() => {
        if (userData?.data) {
            const data = userData.data;

            setFormData({
                name: data.name || "",
                contactNumber: data.contact_number || "",
                address: data.address || "",
                avatar: null,
                bio: data.bio || "",
                orgType: data.org_type || "",
                orgDescription: data.org_description || "",
            });


            if (data.avatar) {
                setAvatarPreview(data.avatar.startsWith('data:') ? data.avatar : `data:image/jpeg;base64,${data.avatar}`);
            }
        }
    }, [userData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData((prev) => ({ ...prev, [name]: value }));
    };

    // Handle file selection
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setFormData((prev) => ({
            ...prev,
            avatar: file,
        }));

        const reader = new FileReader();
        reader.onloadend = () => {
            setAvatarPreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const clearAvatar = () => {
        setFormData((prev) => ({
            ...prev,
            avatar: null,
        }));
        setAvatarPreview("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userId) return;

        try {
            setLoading(true);
            setResponseError("");

            const form = new FormData();
            form.append("name", formData.name);
            form.append("contactNumber", formData.contactNumber);
            form.append("address", formData.address);
            form.append("bio", formData.bio);
            form.append("orgType", formData.orgType);
            form.append("orgDescription", formData.orgDescription);

            if (formData.avatar instanceof File) {
                form.append("avatar", formData.avatar);
            }

            const response = await fetch(
                import.meta.env.VITE_API_BASE_URL + "/api/user/edit",
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    body: form,
                },
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.error || "Update failed");
            }

            if (data?.user) {
                dispatch(loginSuccess({ token, user: data.user }));
            }

            navigate("/profile");
        } catch (error) {
            setResponseError(error.message);
        } finally {
            setLoading(false);
        }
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
                        newPassword: passwordData.newPassword
                    }),
                }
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
            setPasswordData({ oldPassword: "", newPassword: "", confirmPassword: "" });

        } catch (error) {
            toast.error(error.message);
        } finally {
            setPasswordLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a]">
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="bg-[#1B1C4A]/40 backdrop-blur-sm rounded-2xl border border-white/10 shadow-xl overflow-hidden">
                    {/* Header */}
                    <div className="relative px-8 pt-8 pb-6 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-white/10">
                        <div className="flex items-center gap-4">
                            <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
                                <UserCircle className="h-8 w-8 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white">
                                    Edit Profile
                                </h2>
                                <p className="text-gray-400 text-sm mt-1">
                                    Update your personal information
                                </p>
                            </div>
                        </div>
                    </div>


                    <form onSubmit={handleSubmit} className="p-8">
                        {/* Avatar Section */}
                        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-white/10">
                            <div className="relative group">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-1">
                                    <div className="w-full h-full rounded-full bg-[#1B1C4A] overflow-hidden">
                                        {avatarPreview ? (
                                            <img
                                                src={avatarPreview}
                                                alt="Avatar Preview"
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <img
                                                src="/default-avatar.png"
                                                alt="Default Avatar"
                                                className="w-full h-full object-cover"
                                            />
                                        )}
                                    </div>
                                </div>

                                <div className="absolute -bottom-2 -right-2 flex gap-1">
                                    <label className="p-2 bg-blue-600 hover:bg-blue-700 rounded-full cursor-pointer shadow-lg">
                                        <Camera className="h-4 w-4 text-white" />
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleFileChange}
                                        />
                                    </label>

                                    {avatarPreview && (
                                        <button
                                            type="button"
                                            onClick={clearAvatar}
                                            className="p-2 bg-red-600 hover:bg-red-700 rounded-full shadow-lg"
                                        >
                                            <X className="h-4 w-4 text-white" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Fields */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputField
                                label="Full Name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                            />

                            <InputField
                                label="Contact Number"
                                name="contactNumber"
                                value={formData.contactNumber}
                                onChange={handleChange}
                            />

                            <InputField
                                label="Address"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                            />
                        </div>

                        {users?.role === 'user' && (
                            <div className="mt-6">
                                <label className="block text-gray-300 text-sm mb-2">
                                    Bio
                                </label>
                                <textarea
                                    name="bio"
                                    value={formData.bio}
                                    onChange={handleChange}
                                    rows={4}
                                    className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white"
                                />
                            </div>
                        )}

                        {users?.role === 'organization' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                                <InputField
                                    label="Organization Type"
                                    name="orgType"
                                    value={formData.orgType}
                                    onChange={handleChange}
                                />
                                <div className="md:col-span-2">
                                    <label className="block text-gray-300 text-sm mb-2">
                                        Organization Description
                                    </label>
                                    <textarea
                                        name="orgDescription"
                                        value={formData.orgDescription}
                                        onChange={handleChange}
                                        rows={4}
                                        className="w-full p-3 rounded-xl bg-white/5 border border-white/10 text-white"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="pt-8 mt-8 border-t border-white/10">
                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    "Updating..."
                                ) : (
                                    <>
                                        <Save className="h-4 w-4" />
                                        Update Profile
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Change Password Section */}
                <div className="bg-[#1B1C4A]/40 backdrop-blur-sm rounded-2xl border border-white/10 shadow-xl overflow-hidden mt-8">
                    <div className="relative px-8 pt-8 pb-6 border-b border-white/10">
                        <h2 className="text-xl font-bold text-white">Security Settings</h2>
                        <p className="text-gray-400 text-sm mt-1">Update your account password</p>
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
                            <div className="md:col-span-2">
                                <InputField
                                    label="Current Password"
                                    name="oldPassword"
                                    type="password"
                                    value={passwordData.oldPassword}
                                    onChange={handlePasswordChange}
                                    placeholder="Enter current password"
                                />
                            </div>
                            <InputField
                                label="New Password"
                                name="newPassword"
                                type="password"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                                placeholder="Enter new password"
                            />
                            <InputField
                                label="Confirm New Password"
                                name="confirmPassword"
                                type="password"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                                placeholder="Confirm new password"
                            />
                        </div>
                        
                        <div className="pt-8 mt-8 border-t border-white/10">
                            <Button
                                type="submit"
                                disabled={passwordLoading || !passwordData.oldPassword || !passwordData.newPassword}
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
            </div>
        </div>
    );
}

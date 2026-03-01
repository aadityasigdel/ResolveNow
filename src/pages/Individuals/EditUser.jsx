import { Camera, Save, UserCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Button from "../../components/ReusableComponents/Button.jsx";
import InputField from "../../components/ReusableComponents/InputField.jsx";
import useFetchData from "../../hooks/FetchData.js";
import usePutData from "../../hooks/PutData.js";

export default function EditUser() {
    const token = useSelector((state) => state.auth.token);
    const users = useSelector((state) => state.auth.user);
    const userId = users?.user_id;
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        contactNumber: "",
        address: "",
        avatar: "",
        bio: "",
    });

    const [avatarPreview, setAvatarPreview] = useState("");
    const [avatarError, setAvatarError] = useState(false);

    const { putData, result, responseError, loading } = usePutData();
    const { fetchData, result: userData } = useFetchData();

    // Fetch user data from backend
    useEffect(() => {
        if (!token || !userId) return;
        fetchData(`http://localhost:3000/api/user/${userId}`, token);
    }, [userId, token]);

    // Fill form when data arrives
    useEffect(() => {
        if (userData?.data) {
            const data = userData.data;

            setFormData({
                name: data.name || "",
                contactNumber: data.contact_number || "",
                address: data.address || "",
                avatar: data.avatar || "",
                bio: data.bio || "",
            });

            setAvatarPreview(data.avatar || "");
        }
    }, [userData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        if (name === "avatar") {
            setAvatarError(false);
        }
    };

    const handleAvatarUrlChange = (e) => {
        const url = e.target.value;
        setFormData((prev) => ({ ...prev, avatar: url }));
        setAvatarPreview(url);
        setAvatarError(false);
    };

    const handleAvatarError = () => {
        setAvatarError(true);
    };

    const clearAvatar = () => {
        setFormData((prev) => ({ ...prev, avatar: "" }));
        setAvatarPreview("");
        setAvatarError(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userId) {
            console.error("User ID not found");
            return;
        }

        const payload = {
            userId,
            name: formData.name || users.name,
            contactNumber: formData.contactNumber || users.contact_number,
            address: formData.address || users.address,
            avatar: formData.avatar || users.avatar,
            bio: formData.bio || users.bio,
        };

        await putData("http://localhost:3000/api/user/edit", payload, token);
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

                    {/* Success Popup */}
                    {result && (
                        <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50">
                            <div className="bg-[#1B1C4A] border border-white/10 rounded-xl p-6 w-80 text-center shadow-xl">
                                <p className="text-white mb-4">
                                    {typeof result === "object"
                                        ? result.message
                                        : result}
                                </p>

                                <button
                                    onClick={() => navigate("/profile")}
                                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm transition w-full"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {responseError && (
                        <div className="px-8 pt-6">
                            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                                <p className="text-red-400 text-sm flex items-center gap-2">
                                    <span className="h-5 w-5 rounded-full bg-red-500/20 flex items-center justify-center">
                                        ⚠
                                    </span>
                                    {responseError}
                                </p>
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="p-8">
                        {/* Avatar Section */}
                        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-white/10">
                            <div className="relative group">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-1">
                                    <div className="w-full h-full rounded-full bg-[#1B1C4A] overflow-hidden">
                                        {avatarPreview && !avatarError ? (
                                            <img
                                                src={avatarPreview}
                                                alt="Avatar Preview"
                                                className="w-full h-full object-cover"
                                                onError={handleAvatarError}
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <UserCircle className="h-12 w-12 text-gray-500" />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Avatar actions */}
                                <div className="absolute -bottom-2 -right-2 flex gap-1">
                                    <label className="p-2 bg-blue-600 hover:bg-blue-700 rounded-full cursor-pointer transition-colors shadow-lg">
                                        <Camera className="h-4 w-4 text-white" />
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                        />
                                    </label>
                                    {avatarPreview && (
                                        <button
                                            type="button"
                                            onClick={clearAvatar}
                                            className="p-2 bg-red-600 hover:bg-red-700 rounded-full transition-colors shadow-lg"
                                        >
                                            <X className="h-4 w-4 text-white" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="flex-1">
                                <p className="text-sm text-gray-400 mb-1">
                                    Profile Picture
                                </p>
                                <p className="text-xs text-gray-500">
                                    Square image recommended. JPG or PNG.
                                </p>
                            </div>
                        </div>

                        {/* Form Fields */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-5">
                                <InputField
                                    label="Full Name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-blue-500/50"
                                />

                                <InputField
                                    label="Contact Number"
                                    name="contactNumber"
                                    value={formData.contactNumber}
                                    onChange={handleChange}
                                    placeholder="Enter your phone number"
                                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-blue-500/50"
                                />
                            </div>

                            <div className="space-y-5">
                                <InputField
                                    label="Address"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter your address"
                                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-blue-500/50"
                                />

                                <InputField
                                    label="Avatar URL"
                                    name="avatar"
                                    value={formData.avatar}
                                    onChange={handleAvatarUrlChange}
                                    placeholder="https://example.com/avatar.jpg"
                                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-blue-500/50"
                                />
                            </div>
                        </div>

                        {/* Bio */}
                        <div className="mt-6 space-y-2">
                            <label className="block text-gray-300 text-sm font-medium">
                                Bio
                            </label>
                            <textarea
                                name="bio"
                                value={formData.bio}
                                onChange={handleChange}
                                rows={4}
                                placeholder="Tell us a little about yourself..."
                                className="w-full py-3 px-4 bg-white/5 border border-white/10 rounded-xl 
                                    focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent
                                    placeholder:text-gray-600 resize-none transition duration-200 text-white"
                            />
                            <p className="text-xs text-gray-500">
                                Brief description for your profile
                            </p>
                        </div>

                        {/* Form Actions */}
                        <div className="flex gap-3 pt-8 mt-8 border-t border-white/10">
                            <Button
                                type="submit"
                                disabled={loading}
                                className="flex-1 md:flex-none md:min-w-[200px] flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                            >
                                {loading ? (
                                    <div className="flex items-center gap-2">
                                        <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Updating...
                                    </div>
                                ) : (
                                    <>
                                        <Save className="h-4 w-4" />
                                        Update Profile
                                    </>
                                )}
                            </Button>

                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors text-gray-300"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

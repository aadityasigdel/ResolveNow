import { Camera, Save, UserCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import InputField from "../../components/ui/InputField";
import useFetchData from "../../hooks/FetchData.js";

export default function EditUser() {
    const token = useSelector((state) => state.auth.token);
    const users = useSelector((state) => state.auth.user);
    const userId = users?.user_id;
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        contactNumber: "",
        address: "",
        avatar: null, // File object
        bio: "",
    });

    const [avatarPreview, setAvatarPreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [responseError, setResponseError] = useState("");

    const { fetchData, result: userData } = useFetchData();

    // Fetch user data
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
                avatar: null,
                bio: data.bio || "",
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

            if (formData.avatar instanceof File) {
                form.append("avatar", formData.avatar);
            }

            const response = await fetch(
                "http://localhost:3000/api/user/edit",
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

            navigate("/profile");
        } catch (error) {
            setResponseError(error.message);
        } finally {
            setLoading(false);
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

                    {responseError && (
                        <div className="px-8 pt-6 text-red-400">
                            {responseError}
                        </div>
                    )}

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
            </div>
        </div>
    );
}

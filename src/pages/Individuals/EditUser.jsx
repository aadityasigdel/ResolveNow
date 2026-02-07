import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import usePutData from "../../hooks/PutData";
import Button from "../../components/UI/Button";
import InputField from "../../components/UI/InputField";
import { UserCircle, Save } from "lucide-react";
import Navbar from "../../components/Layout/Navbar";

export default function EditUser() {
    const token = useSelector((state) => state.auth.token);
    const users = useSelector((state) => state.auth.user);
    const userId = users?.user_id;

    const [formData, setFormData] = useState({
        name: "",
        contactNumber: "",
        address: "",
        avatar: "",
        bio: "",
    });

    const { putData, result, responseError, loading } = usePutData();

    useEffect(() => {
        if (users) {
            setFormData({
                name: users.name || "",
                contactNumber: users.contact_number || "",
                address: users.address || "",
                avatar: users.avatar || "",
                bio: users.bio || "",
            });
        }
    }, [users]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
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

        await putData("http://localhost:3000/api/editProfile", payload, token);
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0b132b] to-[#020617]">
            <Navbar />
            <div className="max-w-lg mx-auto mt-8 bg-[#14184B] p-8 rounded-2xl shadow-xl border border-gray-700">
                {/* Header */}
                <div className="flex flex-col items-center mb-8">
                    <div className="p-3 bg-blue-50 rounded-full mb-4">
                        <UserCircle className="h-12 w-12 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-100">
                        Edit Profile
                    </h2>
                    <p className="text-gray-400 text-sm mt-1 text-center">
                        Update your personal information
                    </p>
                </div>

                {/* Avatar Preview */}
                {formData.avatar && (
                    <div className="flex justify-center mb-6">
                        <img
                            src={formData.avatar}
                            alt="Avatar Preview"
                            className="w-24 h-24 rounded-full border border-gray-300 object-cover"
                            onError={(e) => {
                                e.target.src =
                                    "https://via.placeholder.com/96?text=Avatar";
                            }}
                        />
                    </div>
                )}

                {/* Success/Error Messages */}
                {result && (
                    <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-green-700 text-center text-sm font-medium">
                            ✓ {result.message}
                        </p>
                    </div>
                )}
                {responseError && (
                    <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-700 text-center text-sm font-medium">
                            ⚠ {responseError}
                        </p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <InputField
                        label="Full Name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                    />

                    <InputField
                        label="Contact Number"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleChange}
                        placeholder="Enter your phone number"
                    />

                    <InputField
                        label="Address"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Enter your address"
                    />

                    <InputField
                        label="Avatar URL"
                        name="avatar"
                        value={formData.avatar}
                        onChange={handleChange}
                        placeholder="https://example.com/avatar.jpg"
                    />

                    {/* Bio */}
                    <div className="space-y-2">
                        <label className="block text-gray-300 text-sm font-medium">
                            Bio
                        </label>
                        <textarea
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            rows={4}
                            placeholder="Tell us about yourself..."
                            className="w-full py-3 px-4 bg-gray-50 border border-gray-300 rounded-lg 
                                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                placeholder:text-gray-400 resize-none transition duration-200"
                        />
                        <p className="text-xs text-gray-400">
                            Brief description for your profile
                        </p>
                    </div>

                    {/* Submit Button */}
                    <Button
                        type="submit"
                        fullWidth
                        disabled={loading}
                        className="flex items-center justify-center gap-2 py-3"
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
                </form>
            </div>
        </div>
    );
}

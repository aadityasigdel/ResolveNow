import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import usePutData from "../../hooks/PutData";
import Button from "../../components/UI/Button";
import InputField from "../../components/UI/InputField";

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
        if (!userId) return;

        await putData(
            "http://localhost:3000/api/editProfile",
            { userId, ...formData },
            token,
        );
    };

    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow-lg rounded-lg">
            <h2 className="text-2xl font-bold mb-6 text-center">
                Edit Profile
            </h2>

            {/* Success/Error messages */}
            {result && (
                <p className="mb-4 text-green-600 text-center">
                    {result.message}
                </p>
            )}
            {responseError && (
                <p className="mb-4 text-red-600 text-center">{responseError}</p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <InputField
                    label="Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                />

                <InputField
                    label="Contact Number"
                    name="contactNumber"
                    value={formData.contactNumber}
                    onChange={handleChange}
                    placeholder="Enter your contact number"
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
                    placeholder="Enter avatar URL"
                />

                {/* Styled textarea to match InputField */}
                <div className="w-full">
                    <label className="block text-gray-300 text-sm font-medium mb-2">
                        Bio
                    </label>
                    <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        rows={4}
                        placeholder="Tell us about yourself"
                        className="w-full py-2 px-4 bg-white border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <Button type="submit" fullWidth disabled={loading}>
                    {loading ? "Updating..." : "Update Profile"}
                </Button>
            </form>
        </div>
    );
}

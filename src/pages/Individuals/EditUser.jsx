import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import usePutData from "../../hooks/PutData";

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

    // Pre-fill form with existing user data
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

    console.log(token);

    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-white shadow rounded">
            <h2 className="text-2xl font-bold mb-4">Edit Profile</h2>

            {/* Success/Error messages */}
            {result && <p className="mb-4 text-green-600">{result.message}</p>}
            {responseError && (
                <p className="mb-4 text-red-600">{responseError}</p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block font-semibold mb-1">Name</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full border px-3 py-2 rounded"
                    />
                </div>

                <div>
                    <label className="block font-semibold mb-1">
                        Contact Number
                    </label>
                    <input
                        type="text"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleChange}
                        className="w-full border px-3 py-2 rounded"
                    />
                </div>

                <div>
                    <label className="block font-semibold mb-1">Address</label>
                    <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        className="w-full border px-3 py-2 rounded"
                    />
                </div>

                <div>
                    <label className="block font-semibold mb-1">
                        Avatar URL
                    </label>
                    <input
                        type="text"
                        name="avatar"
                        value={formData.avatar}
                        onChange={handleChange}
                        className="w-full border px-3 py-2 rounded"
                    />
                </div>

                <div>
                    <label className="block font-semibold mb-1">Bio</label>
                    <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleChange}
                        className="w-full border px-3 py-2 rounded"
                        rows={4}
                    ></textarea>
                </div>

                <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
                    disabled={loading}
                >
                    {loading ? "Updating..." : "Update Profile"}
                </button>
            </form>
        </div>
    );
}

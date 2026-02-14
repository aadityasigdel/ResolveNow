import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import Navbar from "../../components/Layout/Navbar";

export default function UserDetails() {
    const { userId } = useParams(); 
    const token = useSelector((state) => state.auth.token);

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await fetch(
                    `http://localhost:3000/admin/user/${userId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    },
                );

                if (!res.ok) throw new Error("Failed to fetch user");

                const data = await res.json();
                setUser(data.user || data.data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, [userId, token]);

    if (loading)
        return (
            <div className="min-h-screen bg-gray-900 text-white">
                <Navbar />
                <div className="p-6 text-center text-gray-300">
                    Loading user...
                </div>
            </div>
        );

    if (error)
        return (
            <div className="min-h-screen bg-gray-900 text-white">
                <Navbar />
                <div className="p-6 text-center text-red-400">{error}</div>
            </div>
        );

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <Navbar />
            <div className="max-w-3xl mx-auto p-6">
                <h1 className="text-3xl font-bold mb-6">User Details</h1>

                <div className="bg-gray-800 rounded-lg p-6 space-y-4">
                    <div>
                        <span className="text-gray-400">User ID:</span>{" "}
                        <span className="font-medium">{user.user_id}</span>
                    </div>

                    <div>
                        <span className="text-gray-400">Name:</span>{" "}
                        <span className="font-medium">{user.name}</span>
                    </div>

                    <div>
                        <span className="text-gray-400">Email:</span>{" "}
                        <span className="font-medium">{user.email}</span>
                    </div>

                    <div>
                        <span className="text-gray-400">Role:</span>{" "}
                        <span className="capitalize font-medium">
                            {user.role}
                        </span>
                    </div>

                    <div>
                        <span className="text-gray-400">Contact:</span>{" "}
                        <span className="font-medium">
                            {user.contact_number || "—"}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}

import { useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../../components/Layout/Navbar";
import useFetchData from "../../hooks/FetchData.js";

const UserInfoRow = ({ label, value, isImportant = false }) => (
    <div className="flex flex-col sm:flex-row sm:items-center py-3 border-b border-gray-700 last:border-0">
        <span className="text-gray-400 sm:w-1/3">{label}</span>
        <span
            className={`font-medium ${isImportant ? "text-white" : "text-gray-300"}`}
        >
            {value || "—"}
        </span>
    </div>
);

export default function UserDetails() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const {
        fetchData,
        result: user,
        responseError: error,
        loading,
    } = useFetchData();

    useEffect(() => {
        if (token) {
            fetchData(`http://localhost:3000/admin/${userId}`, token);
        }
    }, [userId, token]);

    // Normalize user data
    const userData = useMemo(() => {
        if (!user) return null;
        return user.user || user.data || user;
    }, [user]);

    const handleGoBack = () => {
        navigate(-1);
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 text-white">
                <Navbar />
                <div className="max-w-3xl mx-auto p-6">
                    <div className="animate-pulse">
                        {/* Skeleton loading UI */}
                        <div className="h-8 bg-gray-700 rounded w-48 mb-6"></div>
                        <div className="bg-gray-800 rounded-lg p-6 space-y-4">
                            {[...Array(5)].map((_, i) => (
                                <div
                                    key={i}
                                    className="flex flex-col sm:flex-row sm:items-center py-3 border-b border-gray-700 last:border-0"
                                >
                                    <div className="h-4 bg-gray-700 rounded sm:w-1/3 mb-2 sm:mb-0"></div>
                                    <div className="h-4 bg-gray-700 rounded sm:w-2/3"></div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen bg-gray-900 text-white">
                <Navbar />
                <div className="max-w-3xl mx-auto p-6 text-center">
                    <div className="bg-red-900/20 border border-red-700 rounded-lg p-8">
                        <svg
                            className="w-16 h-16 text-red-500 mx-auto mb-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        <p className="text-red-400 mb-4">{error}</p>
                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={handleRetry}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                            >
                                Try Again
                            </button>
                            <button
                                onClick={handleGoBack}
                                className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
                            >
                                Go Back
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Not found state
    if (!userData) {
        return (
            <div className="min-h-screen bg-gray-900 text-white">
                <Navbar />
                <div className="max-w-3xl mx-auto p-6 text-center">
                    <div className="bg-gray-800 rounded-lg p-8">
                        <svg
                            className="w-16 h-16 text-gray-600 mx-auto mb-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                        <p className="text-gray-400 mb-4">User not found.</p>
                        <button
                            onClick={handleGoBack}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Format dates if available
    const formatDate = (dateString) => {
        if (!dateString) return "—";
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            <Navbar />
            <div className="max-w-3xl mx-auto p-6">
                {/* Header with back button */}
                <div className="flex items-center gap-4 mb-6">
                    <button
                        onClick={handleGoBack}
                        className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                        aria-label="Go back"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M10 19l-7-7m0 0l7-7m-7 7h18"
                            />
                        </svg>
                    </button>
                    <h1 className="text-3xl font-bold">User Details</h1>
                </div>

                {/* User info card */}
                <div className="bg-gray-800 rounded-lg p-6">
                    {/* Avatar/Initials */}
                    <div className="flex items-center gap-4 mb-6 pb-4 border-b border-gray-700">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#0EA5E9] flex items-center justify-center text-2xl font-bold">
                            {userData.name?.charAt(0).toUpperCase() || "U"}
                        </div>
                        <div>
                            <h2 className="text-2xl font-semibold">
                                {userData.name || "Unknown User"}
                            </h2>
                            <p className="text-gray-400">
                                User ID:{" "}
                                {userData.user_id || userData.id || "N/A"}
                            </p>
                        </div>
                    </div>

                    {/* User details grid */}
                    <div className="space-y-1">
                        <UserInfoRow
                            label="Full Name"
                            value={userData.name}
                            isImportant={true}
                        />

                        <UserInfoRow
                            label="Email Address"
                            value={userData.email}
                        />

                        <UserInfoRow
                            label="Role"
                            value={
                                <span
                                    className={`capitalize px-2 py-1 rounded-full text-xs ${
                                        userData.role === "admin"
                                            ? "bg-purple-900/50 text-purple-300"
                                            : userData.role === "moderator"
                                              ? "bg-blue-900/50 text-blue-300"
                                              : "bg-gray-700 text-gray-300"
                                    }`}
                                >
                                    {userData.role}
                                </span>
                            }
                        />

                        <UserInfoRow
                            label="Contact Number"
                            value={userData.contact_number}
                        />

                        {userData.created_at && (
                            <UserInfoRow
                                label="Member Since"
                                value={formatDate(userData.created_at)}
                            />
                        )}
                    </div>

                    {/* Action buttons */}
                    <div className="mt-6 pt-4 border-t border-gray-700 flex gap-3">
                        <button
                            onClick={() =>
                                navigate(`/admin/users/edit/${userId}`)
                            }
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                        >
                            Edit User
                        </button>
                        <button
                            onClick={() => navigate("/admin/user")}
                            className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
                        >
                            Back to Users
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

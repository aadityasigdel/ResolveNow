import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import SIDEBAR_MENU from "../../constants/AdminMenu";
import Sidebar from "../../components/ui/Sidebar";
import useFetchData from "../../hooks/FetchData";

export default function AdminSettings() {
    const token = useSelector((state) => state.auth.token);
    const userId = useSelector((state) => state.auth.user?.user_id);
    const navigate = useNavigate();

    const [activeMenu, setActiveMenu] = useState("Settings");

    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (token && userId) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/admin/user/${userId}`, token);
        }
    }, [token, userId]);

    const user = result?.user || result?.data;

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white flex">
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Admin Panel"
            />

            <main className="flex-1 p-10 overflow-y-auto">
                <div className="max-w-7xl mx-auto w-full space-y-10">
                    {/* Page Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                                Profile Settings
                            </h1>
                            <p className="text-gray-400 mt-2">
                                Manage your personal information and account
                                details.
                            </p>
                        </div>
                    </div>

                    {/* Loading */}
                    {loading && (
                        <div className="flex items-center justify-center py-20">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
                        </div>
                    )}

                    {/* Error */}
                    {responseError && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5 text-red-400">
                            {responseError}
                        </div>
                    )}

                    {user && (
                        <>
                            {/* Profile Overview Card */}
                            <div className="bg-gradient-to-br from-[#1B1C4A]/60 to-[#14163a]/60 backdrop-blur-xl rounded-2xl border border-white/10 p-8 shadow-xl shadow-black/30">
                                <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                                    {/* Avatar */}
                                    <div className="relative">
                                        <img
                                            src={
                                                user.avatar
                                                    ? (user.avatar.startsWith('data:') ? user.avatar : `data:image/png;base64,${user.avatar}`)
                                                    : "/default-avatar.png"
                                            }
                                            alt="Avatar"
                                            className="w-28 h-28 rounded-full object-cover border-4 border-blue-500/40 shadow-lg"
                                        />
                                        <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-[#0B1026]"></div>
                                    </div>

                                    {/* Basic Info */}
                                    <div className="flex-1 text-center md:text-left">
                                        <h2 className="text-2xl font-semibold">
                                            {user.name}
                                        </h2>
                                        <p className="text-gray-400">
                                            {user.email}
                                        </p>

                                        <div className="mt-4 flex flex-wrap gap-4 justify-center md:justify-start">
                                            <div className="bg-white/5 px-4 py-2 rounded-lg border border-white/10 text-sm">
                                                Contact:{" "}
                                                {user.contact_number ||
                                                    "Not set"}
                                            </div>
                                            <div className="bg-white/5 px-4 py-2 rounded-lg border border-white/10 text-sm">
                                                Address:{" "}
                                                {user.address || "Not set"}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Edit Button */}
                                    <div>
                                        <button
                                            onClick={() =>
                                                navigate("/EditUser")
                                            }
                                            className="px-6 py-3 bg-gradient-to-r cursor-pointer from-[#0EA5E9] to-[#6D28D9] rounded-xl font-medium transition-all duration-200 shadow-lg shadow-blue-600/20 hover:scale-105"
                                        >
                                            Edit Profile
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Detailed Information */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Bio Card */}
                                <div className="lg:col-span-2 bg-[#1B1C4A]/40 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                                    <h3 className="text-lg font-semibold mb-4">
                                        About
                                    </h3>
                                    <p className="text-gray-300 leading-relaxed">
                                        {user.bio || "No bio provided yet."}
                                    </p>
                                </div>

                                {/* Account Info */}
                                <div className="bg-[#1B1C4A]/40 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                                    <h3 className="text-lg font-semibold mb-4">
                                        Account Info
                                    </h3>

                                    <div className="space-y-4 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-400">
                                                Role
                                            </span>
                                            <span className="capitalize">
                                                {user.role || "Admin"}
                                            </span>
                                        </div>

                                        <div className="flex justify-between">
                                            <span className="text-gray-400">
                                                Member Since
                                            </span>
                                            <span>
                                                {user.created_at
                                                    ? new Date(
                                                        user.created_at,
                                                    ).toLocaleDateString()
                                                    : "N/A"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}

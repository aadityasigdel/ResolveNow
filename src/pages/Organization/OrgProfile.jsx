import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import SIDEBAR_MENU from "../../constants/OrganizationMenu";
import Sidebar from "../../components/ui/Sidebar";
import useFetchData from "../../hooks/FetchData";

export default function OrgProfile() {
    const token = useSelector((state) => state.auth.token);
    const userId = useSelector((state) => state.auth.user?.user_id);
    const navigate = useNavigate();

    const [activeMenu, setActiveMenu] = useState("Settings");

    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (token && userId) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/org/user/${userId}`, token);
        }
    }, [token, userId]);

    const user = result?.user || result?.data;

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white flex">
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Organization"
            />

            <main className="flex-1 p-10 overflow-y-auto">
                <div className="max-w-7xl mx-auto w-full space-y-10">
                    {/* Header */}
                    <div>
                        <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                            Organization Profile
                        </h1>
                        <p className="text-gray-400 mt-2">
                            View and manage your organization details.
                        </p>
                    </div>

                    {loading && (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin h-10 w-10 border-b-2 border-blue-500 rounded-full"></div>
                        </div>
                    )}

                    {responseError && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5 text-red-400">
                            {responseError}
                        </div>
                    )}

                    {user && (
                        <>
                            {/* Profile Overview */}
                            <div className="bg-gradient-to-br from-[#1B1C4A]/60 to-[#14163a]/60 backdrop-blur-xl rounded-2xl border border-white/10 p-8 shadow-xl shadow-black/30">
                                <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
                                    {/* Avatar */}
                                    <img
                                        src={
                                            user.avatar
                                                ? (user.avatar.startsWith('data:') ? user.avatar : `data:image/png;base64,${user.avatar}`)
                                                : "/default-avatar.png"
                                        }
                                        alt="Avatar"
                                        className="w-28 h-28 rounded-full object-cover border-4 border-blue-500/40"
                                    />

                                    {/* Main Info */}
                                    <div className="flex-1 text-center md:text-left">
                                        <h2 className="text-2xl font-semibold">
                                            {user.name}
                                        </h2>
                                        <p className="text-gray-400">
                                            {user.email}
                                        </p>

                                        {/* Organization Type Badge */}
                                        {user.org_type && (
                                            <div className="mt-3 inline-block bg-blue-600/20 text-blue-400 px-4 py-1 rounded-full text-xs border border-blue-500/30">
                                                {user.org_type}
                                            </div>
                                        )}

                                        <div className="mt-4 flex flex-wrap gap-4 justify-center md:justify-start text-sm">
                                            <div className="bg-white/5 px-4 py-2 rounded-lg border border-white/10">
                                                Contact:{" "}
                                                {user.contact_number ||
                                                    "Not set"}
                                            </div>
                                            <div className="bg-white/5 px-4 py-2 rounded-lg border border-white/10">
                                                Address:{" "}
                                                {user.address || "Not set"}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Edit Button */}
                                    <button
                                        onClick={() => navigate("/EditUser")}
                                        className="px-6 py-3 bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9] rounded-xl font-medium hover:scale-105 transition"
                                    >
                                        Edit Profile
                                    </button>
                                </div>
                            </div>

                            {/* Organization Details Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Organization Description */}
                                <div className="lg:col-span-2 bg-[#1B1C4A]/40 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                                    <h3 className="text-lg font-semibold mb-4">
                                        Organization Description
                                    </h3>
                                    <p className="text-gray-300 leading-relaxed">
                                        {user.org_description ||
                                            "No organization description provided."}
                                    </p>
                                </div>

                                {/* Account Info */}
                                <div className="bg-[#1B1C4A]/40 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                                    <h3 className="text-lg font-semibold mb-4">
                                        Account Information
                                    </h3>

                                    <div className="space-y-4 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-400">
                                                Role
                                            </span>
                                            <span className="capitalize">
                                                {user.role}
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

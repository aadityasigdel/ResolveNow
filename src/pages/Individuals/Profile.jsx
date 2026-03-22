import { useEffect } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import Navbar from "../../components/layout/Navbar";
import useFetchData from "../../hooks/FetchData.js";

import ProfileHeader from "../../features/user/components/Profile/ProfileHeader";
import UserComplaints from "../../features/user/components/Profile/UserComplaints";

export default function Profile() {
    const token = useSelector((state) => state.auth.token);
    const users = useSelector((state) => state.auth.user);
    const userId = users?.user_id;

    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (!token || !userId) return;

        fetchData(
            `${import.meta.env.VITE_API_BASE_URL}/api/user/${userId}`,
            token,
        );
    }, [userId, token]);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    if (loading) return <p className="text-white p-10">Loading profile...</p>;
    if (responseError)
        return (
            <p className="text-gray-400 p-10">
                Unable to load profile. Please try again.
            </p>
        );
    if (!result?.data)
        return <p className="text-gray-400 p-10">No profile data</p>;

    const user = result.data;

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0b132b] to-[#020617]">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            <div className="max-w-5xl mx-auto px-6 py-10 text-white space-y-8">
                {/* Profile Header */}
                <ProfileHeader user={user} />

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* About Section */}
                    <div className="bg-[#14184B]/60 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                            About Me
                        </h3>
                        <p className="text-gray-300 leading-relaxed italic">
                            {user.bio ||
                                "No bio provided yet. Add one to let people know more about you!"}
                        </p>
                    </div>

                    {/* Account Info Section */}
                    <div className="bg-[#14184B]/60 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                        <h3 className="text-xl font-semibold mb-4">
                            Account Information
                        </h3>
                        <div className="space-y-4 text-sm">
                            <div className="flex justify-between border-b border-white/5 pb-2">
                                <span className="text-gray-400">
                                    Account Type
                                </span>
                                <span className="capitalize">{user.role}</span>
                            </div>
                            <div className="flex justify-between border-b border-white/5 pb-2">
                                <span className="text-gray-400">Join Date</span>
                                <span>
                                    {user.created_at
                                        ? new Date(
                                              user.created_at,
                                          ).toLocaleDateString("en-US", {
                                              year: "numeric",
                                              month: "long",
                                              day: "numeric",
                                          })
                                        : "N/A"}
                                </span>
                            </div>
                            <div className="flex justify-between border-b border-white/5 pb-2">
                                <span className="text-gray-400">
                                    Primary Email
                                </span>
                                <span>{user.email}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-400">
                                    Contact Number
                                </span>
                                <span>
                                    {user.contact_number || "Not provided"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* My Complaints Section */}
                <UserComplaints userId={userId} />
            </div>
        </div>
    );
}

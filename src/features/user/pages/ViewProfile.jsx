import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import useFetchData from "../../../hooks/FetchData.js";
import { timeAgo } from "../../../utils/timeAgo";
import Navbar from "../../../widgets/navigation/Navbar";
import PostCard from "../../complaints/ui/PostCard";

function ViewProfileHeader({ user, userId }) {
    if (!user) return null;

    const avatarSrc = user.has_avatar
        ? `${import.meta.env.VITE_API_BASE_URL}/api/user/${userId}/avatar`
        : "/default-avatar.png";

    return (
        <div className="bg-[#14184B] rounded-2xl p-6 shadow-xl">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                <div className="relative">
                    <img
                        src={avatarSrc}
                        alt={`${user.name || "User"} avatar`}
                        className="w-24 h-24 rounded-full border-4 border-blue-500 object-cover"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/default-avatar.png";
                        }}
                    />
                </div>

                <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-semibold text-white">
                        {user.name || "Unknown User"}
                    </h2>

                    {user.role && (
                        <p className="text-gray-300 text-sm capitalize mt-1">
                            {user.role}
                        </p>
                    )}

                    {user.address && (
                        <div className="flex items-center gap-2 mt-2 text-sm text-gray-400 justify-center md:justify-start">
                            <FaMapMarkerAlt /> {user.address}
                        </div>
                    )}

                    {user.bio && (
                        <p className="mt-3 text-gray-400 text-sm italic">
                            "{user.bio}"
                        </p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 text-sm text-gray-300">
                {user.email && (
                    <div className="flex items-center gap-2">
                        <FaEnvelope /> {user.email}
                    </div>
                )}
                <div className="flex items-center gap-2">
                    <FaPhoneAlt /> {user.contact_number || "Not provided"}
                </div>
            </div>

            {user.created_at && (
                <p className="mt-4 text-xs text-gray-500">
                    Member since{" "}
                    {new Date(user.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                    })}
                </p>
            )}
        </div>
    );
}

function ViewProfileComplaints({ userId, token }) {
    const { fetchData, result, loading, responseError } = useFetchData();
    const [complaints, setComplaints] = useState([]);

    const handleVoteSuccess = (updated) => {
        setComplaints((prev) =>
            prev.map((c) =>
                c.complaint_id === updated.complaint_id
                    ? { ...c, vote_count: updated.vote_count }
                    : c,
            ),
        );
    };
    useEffect(() => {
        if (token && userId) {
            fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/user/${userId}`,
                token,
            );
        }
    }, [token, userId]);

    useEffect(() => {
        if (result?.complaints) {
            setComplaints(result.complaints);
        }
    }, [result]);
    
    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    if (loading) return <p className="text-gray-400">Loading complaints...</p>;
    if (responseError)
        return <p className="text-gray-400">Unable to load complaints.</p>;
    if (complaints.length === 0)
        return (
            <div className="bg-[#14184B]/40 backdrop-blur-md rounded-2xl p-8 text-center border border-white/10">
                <p className="text-gray-400">
                    This user hasn't posted any complaints yet.
                </p>
            </div>
        );

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-semibold px-2">Their Complaints</h3>
            <div className="grid grid-cols-1 gap-6">
                {complaints.map((complaint) => (
                    <PostCard
                        key={complaint.complaint_id}
                        complaintId={complaint.complaint_id}
                        user={complaint.user_name || "User"}
                        avatar={complaint.user_avatar}
                        timeAgo={timeAgo(complaint.submission_date)}
                        title={complaint.title}
                        description={complaint.description}
                        critical={complaint.priority === "High"}
                        votes={complaint.vote_count || 0}
                        reviews={complaint.feedback_count || 0}
                        status={complaint.status}
                        hasImage={complaint.img_proof !== null}
                        onVoteSuccess={handleVoteSuccess}
                    />
                ))}
            </div>
        </div>
    );
}

export default function ViewProfile() {
    const { userId } = useParams();
    const token = useSelector((state) => state.auth.token);

    const {
        fetchData: fetchUser,
        result: userResult,
        loading: userLoading,
        responseError: userError,
    } = useFetchData();

    useEffect(() => {
        if (token && userId) {
            fetchUser(
                `${import.meta.env.VITE_API_BASE_URL}/api/user/${userId}`,
                token,
            );
        }
    }, [userId, token]);

    const user = userResult?.data;

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0b132b] to-[#020617]">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            <div className="max-w-5xl mx-auto px-6 py-10 text-white space-y-8">
                {userLoading && (
                    <div className="text-center py-12 text-gray-400">
                        Loading profile...
                    </div>
                )}
                {userError && (
                    <p className="text-gray-400">Unable to load profile.</p>
                )}

                {user && (
                    <>
                        <ViewProfileHeader user={user} userId={userId} />

                        <div className="bg-[#14184B]/60 backdrop-blur-md rounded-2xl border border-white/10 p-6">
                            <h3 className="text-xl font-semibold mb-4">
                                Account Information
                            </h3>
                            <div className="space-y-4 text-sm">
                                <div className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-gray-400">
                                        Account Type
                                    </span>
                                    <span className="capitalize">
                                        {user.role}
                                    </span>
                                </div>
                                <div className="flex justify-between border-b border-white/5 pb-2">
                                    <span className="text-gray-400">
                                        Join Date
                                    </span>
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

                        <ViewProfileComplaints userId={userId} token={token} />
                    </>
                )}

                <div className="text-center pt-8 border-t border-white/5">
                    <p className="text-gray-500 text-xs text-center">
                        ResolveNow Platform • Helping communities improve
                        together
                    </p>
                </div>
            </div>
        </div>
    );
}

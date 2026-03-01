import React, { useState, useEffect } from "react";
import Review from "../../features/complaints/FeedFeatures/Review";

const PostCard = React.memo(function PostCard({
    complaintId,
    user,
    avatar,
    timeAgo,
    distance,
    title,
    description,
    imageUrl,
    critical,
    votes,
    reviews,
    location,
    VoteComponent,
}) {
    const safeUser = user || "Anonymous";
    const safeAvatar = avatar || "/default-avatar.png";
    const safeTitle = title || "Untitled issue";
    const safeDescription = description || "No description was provided.";
    const safeVotes = Number.isFinite(votes) ? votes : 0;
    const safeReviews = Number.isFinite(reviews) ? reviews : 0;
    const safeLocation = location || "Unknown location";
    const safeTime = timeAgo || "Just now";
    const safeDistance = distance || "";

    const [avatarSrc, setAvatarSrc] = useState(safeAvatar);
    const [showComments, setShowComments] = useState(false);

    // Close on ESC
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === "Escape") setShowComments(false);
        };
        if (showComments) {
            document.addEventListener("keydown", handleEsc);
            document.body.style.overflow = "hidden";
        }
        return () => {
            document.removeEventListener("keydown", handleEsc);
            document.body.style.overflow = "auto";
        };
    }, [showComments]);

    return (
        <>
            {/* ================= POST CARD ================= */}
            <div className="bg-[#1B1C4A] rounded-2xl overflow-hidden shadow-lg mb-8">
                {/* HEADER */}
                <div className="p-5 border-b border-[#2A2B6B]">
                    <div className="flex items-center gap-3 mb-3">
                        <img
                            src={avatarSrc}
                            alt={safeUser}
                            className="w-10 h-10 rounded-full object-cover"
                            onError={(e) => {
                                e.target.onerror = null;
                                setAvatarSrc("/default-avatar.png");
                            }}
                        />
                        <div>
                            <p className="font-semibold text-white">
                                {safeUser}
                            </p>
                            <p className="text-sm text-gray-400">
                                {safeTime}
                                {safeDistance && ` • ${safeDistance}`}
                            </p>
                        </div>
                    </div>

                    <h2 className="text-xl font-bold text-white mb-2">
                        {safeTitle}
                    </h2>

                    <p className="text-gray-300 leading-relaxed">
                        {safeDescription}
                    </p>
                </div>

                {/* IMAGE */}
                {imageUrl ? (
                    <div className="relative">
                        <img
                            src={imageUrl}
                            alt={safeTitle}
                            className="w-full h-56 object-cover"
                        />
                        {critical && (
                            <div className="absolute top-3 right-3 bg-black/80 px-3 py-1 rounded-full text-sm text-red-400 border border-red-500">
                                🔴 Critical
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="w-full h-40 flex items-center justify-center text-gray-400 text-sm bg-[#15184A]">
                        No image provided
                    </div>
                )}

                {/* FOOTER */}
                <div className="p-4 border-t border-[#2A2B6B] flex justify-between items-center">
                    <div className="flex items-center gap-5">
                        {VoteComponent && <VoteComponent />}
                        <span className="text-white font-semibold">
                            {safeVotes}
                        </span>

                        <button
                            onClick={() => setShowComments(true)}
                            className="text-sm transition flex items-center gap-1 text-gray-300 hover:text-white"
                        >
                            💬 {safeReviews}
                        </button>
                    </div>

                    <span className="text-sm text-gray-400">
                        📍 {safeLocation}
                    </span>
                </div>
            </div>

            {/* ================= FACEBOOK STYLE MODAL ================= */}
            {showComments && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-title"
                >
                    {/* Overlay */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                        onClick={() => setShowComments(false)}
                        aria-label="Close modal"
                    />

                    {/* Modal */}
                    <div className="relative bg-[#1B1C4A] w-[95%] max-w-2xl max-h-[85vh] rounded-2xl shadow-2xl flex flex-col animate-scaleIn">
                        {/* Modal Header */}
                        <div className="flex justify-between items-center px-6 py-4 border-b border-[#2A2B6B]">
                            <h3
                                id="modal-title"
                                className="text-white font-semibold text-lg"
                            >
                                💬 Comments & Reviews
                            </h3>
                            <button
                                onClick={() => setShowComments(false)}
                                className="text-gray-400 hover:text-white text-xl focus:outline-none focus:ring-2 focus:ring-blue-500 rounded p-1"
                                aria-label="Close comments"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Scrollable Review Section */}
                        <div className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">
                            <Review complaintId={complaintId} />
                        </div>
                    </div>
                </div>
            )}

            {/* Animation + Scrollbar */}
            <style jsx>{`
                .animate-scaleIn {
                    animation: scaleIn 0.2s ease-out;
                }

                @keyframes scaleIn {
                    from {
                        opacity: 0;
                        transform: scale(0.95);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #1e1f4a;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #2a2b6b;
                    border-radius: 3px;
                }
            `}</style>
        </>
    );
});

export default PostCard;

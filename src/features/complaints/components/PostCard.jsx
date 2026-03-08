import React, { useState, useEffect } from "react";
import Review from "../FeedFeatures/Review";

const PostCard = React.memo(function PostCard({
    complaintId,
    user,
    avatar,
    timeAgo,
    distance,
    title,
    description,
    critical,
    votes,
    reviews,
    location,
    VoteComponent,
    hasImage,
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

    const [showComments, setShowComments] = useState(false);
    const [imageSrc, setImageSrc] = useState(null);
    const [imageLoading, setImageLoading] = useState(false);
    const [avatarSrc, setAvatarSrc] = useState(null);

    useEffect(() => {
        if (!avatar) {
            setAvatarSrc("/default-avatar.png");
            return;
        }

        if (typeof avatar === "string") {
            setAvatarSrc(avatar.startsWith('data:') ? avatar : `data:image/png;base64,${avatar}`);
        } else {
            setAvatarSrc("/default-avatar.png");
        }
    }, [avatar]);

    // ================= FETCH PROTECTED IMAGE =================
    useEffect(() => {
        if (!complaintId || hasImage === false) return;

        let objectUrl;

        const fetchImage = async () => {
            try {
                setImageLoading(true);
                const token = localStorage.getItem("token");

                const response = await fetch(
                    `http://localhost:3000/api/post/${complaintId}/image`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    },
                );

                if (!response.ok) throw new Error("No image");

                const blob = await response.blob();
                objectUrl = URL.createObjectURL(blob);

                setImageSrc(objectUrl);
            } catch {
                setImageSrc(null);
            } finally {
                setImageLoading(false);
            }
        };

        fetchImage();

        return () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [complaintId]);

    // ================= ESC CLOSE MODAL =================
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

                {/* IMAGE SECTION */}
                {complaintId ? (
                    <div className="relative">
                        {imageLoading ? (
                            <div className="w-full h-56 flex items-center justify-center bg-[#15184A] text-gray-400">
                                Loading image...
                            </div>
                        ) : imageSrc ? (
                            <img
                                src={imageSrc}
                                alt={safeTitle}
                                className="w-full h-56 object-cover"
                            />
                        ) : (
                            <div className="w-full h-56 flex items-center justify-center bg-[#15184A] text-gray-400">
                                No image provided
                            </div>
                        )}

                        {critical && (
                            <div className="absolute top-3 right-3 bg-black/80 px-3 py-1 rounded-full text-sm text-red-400 border border-red-500">
                                🔴 Critical
                            </div>
                        )}
                    </div>
                ) : null}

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

            {/* MODAL */}
            {showComments && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowComments(false)}
                    />

                    <div className="relative bg-[#1B1C4A] w-[95%] max-w-2xl max-h-[85vh] rounded-2xl shadow-2xl flex flex-col animate-scaleIn">
                        <div className="flex justify-between items-center px-6 py-4 border-b border-[#2A2B6B]">
                            <h3 className="text-white font-semibold text-lg">
                                💬 Comments & Reviews
                            </h3>
                            <button
                                onClick={() => setShowComments(false)}
                                className="text-gray-400 hover:text-white text-xl"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">
                            <Review complaintId={complaintId} />
                        </div>
                    </div>
                </div>
            )}
        </>
    );
});

export default PostCard;

import React, { useState } from "react";

const PostCard = React.memo(function PostCard({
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

    // Cache avatar locally to prevent reload flicker
    const [avatarSrc, setAvatarSrc] = useState(safeAvatar);

    return (
        <div className="bg-[#1B1C4A] rounded-2xl overflow-hidden shadow-lg mb-8">
            {/* Header */}
            <div className="p-5 border-b border-[#2A2B6B]">
                <div className="flex items-center gap-3 mb-2">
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
                        <p className="font-semibold text-white">{safeUser}</p>
                        <p className="text-sm text-gray-400">
                            {safeTime}
                            {safeDistance && ` • ${safeDistance}`}
                        </p>
                    </div>
                </div>

                <h2 className="text-xl font-bold text-white">{safeTitle}</h2>
                <p className="text-gray-300">{safeDescription}</p>
            </div>

            {/* Image */}
            {imageUrl ? (
                <div className="relative">
                    <img
                        src={imageUrl}
                        alt={safeTitle}
                        className="w-full h-56 object-cover"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = "none";
                        }}
                    />
                    {critical && (
                        <div className="absolute top-3 right-3 bg-black/80 px-3 py-1 rounded-full text-sm">
                            🔴 Critical
                        </div>
                    )}
                </div>
            ) : (
                <div className="w-full h-40 flex items-center justify-center text-gray-400 text-sm bg-[#15184A]">
                    No image provided
                </div>
            )}

            {/* Footer */}
            <div className="p-4 border-t border-[#2A2B6B] flex justify-between items-center">
                <div className="flex items-center gap-4">
                    {VoteComponent && <VoteComponent />}
                    {safeVotes}

                    <span className="text-gray-300 text-sm">
                        💬 {safeReviews}{" "}
                        {safeReviews === 1 ? "review" : "reviews"}
                    </span>
                </div>

                <span className="text-sm text-gray-400">📍 {safeLocation}</span>
            </div>
        </div>
    );
});

export default PostCard;

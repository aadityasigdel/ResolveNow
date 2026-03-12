import React, { useState, useEffect, useRef } from "react";
import { FaEllipsisV } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import Review from "../FeedFeatures/Review";
import Vote from "../FeedFeatures/Vote";
import ReportModal from "../FeedFeatures/ReportModal";

const PostCard = React.memo(function PostCard({
    complaintId,
    postUserId,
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
    onVoteSuccess,
    hasImage,
    showMenuOption = false,
}) {
    const navigate = useNavigate();
    const [showComments, setShowComments] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [imageSrc, setImageSrc] = useState(null);
    const [imageLoading, setImageLoading] = useState(false);
    const [avatarSrc, setAvatarSrc] = useState(null);
    const [isVisible, setIsVisible] = useState(false);
    
    const cardRef = useRef(null);
    const menuRef = useRef(null);

    const handleUserClick = () => {
        if (postUserId) {
            navigate(`/Profile/${postUserId}`);
        }
    };

    // ================= CLOSE MENU ON CLICK OUTSIDE =================
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setShowMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // ================= AVATAR SETUP =================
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

    // ================= LAZY LOADING OBSERVER =================
    useEffect(() => {
        if (!hasImage) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.1, rootMargin: "200px" } // Build 200px buffer
        );

        if (cardRef.current) observer.observe(cardRef.current);

        return () => observer.disconnect();
    }, [hasImage]);

    // ================= FETCH PROTECTED IMAGE (LAZY) =================
    useEffect(() => {
        if (!complaintId || !isVisible || !hasImage) return;

        let objectUrl;
        const fetchImage = async () => {
            try {
                setImageLoading(true);
                const token = localStorage.getItem("token");

                const response = await fetch(
                    `http://localhost:3000/api/post/${complaintId}/image`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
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
    }, [complaintId, isVisible, hasImage]);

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
            <div ref={cardRef} className="bg-[#1B1C4A] rounded-2xl overflow-hidden shadow-lg mb-8 border border-white/5">
                {/* HEADER */}
                <div className="p-5 border-b border-[#2A2B6B] flex justify-between items-start">
                    <div 
                        className="flex items-center gap-3 mb-3 cursor-pointer group"
                        onClick={handleUserClick}
                    >
                        <img
                            src={avatarSrc}
                            alt={user || "User"}
                            className="w-10 h-10 rounded-full object-cover border border-white/10 group-hover:border-blue-400 transition-colors"
                            onError={(e) => {
                                e.target.onerror = null;
                                setAvatarSrc("/default-avatar.png");
                            }}
                        />
                        <div>
                            <p className="font-semibold text-white group-hover:text-blue-400 transition-colors">
                                {user || "Anonymous"}
                            </p>
                            <p className="text-sm text-gray-400">
                                {timeAgo || "Just now"}
                                {distance && ` • ${distance}`}
                            </p>
                        </div>
                    </div>

                    {/* Menu Button */}
                    {showMenuOption && (
                        <div className="relative" ref={menuRef}>
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowMenu(!showMenu);
                                }}
                                className="text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors"
                            >
                                <FaEllipsisV />
                            </button>

                            {showMenu && (
                                <div className="absolute right-0 mt-2 w-48 bg-[#2A2B6B] rounded-xl shadow-2xl border border-white/10 overflow-hidden z-[70] animate-in fade-in slide-in-from-top-2 duration-200">
                                    <button
                                        onClick={() => {
                                            setShowMenu(false);
                                            setShowReportModal(true);
                                        }}
                                        className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-white/5 transition-colors flex items-center gap-2"
                                    >
                                        🚩 Submit Report
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="px-5 pb-5">
                    <h2 className="text-xl font-bold text-white mb-2">
                        {title || "Untitled issue"}
                    </h2>

                    <p className="text-gray-300 leading-relaxed text-sm">
                        {description || "No description was provided."}
                    </p>
                </div>

                {/* IMAGE SECTION */}
                {hasImage && (
                    <div className="relative min-h-[224px] bg-[#15184A]/50">
                        {imageLoading ? (
                            <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                                <div className="animate-pulse">Loading image...</div>
                            </div>
                        ) : imageSrc ? (
                            <img
                                src={imageSrc}
                                alt={title}
                                className="w-full h-auto max-h-[400px] object-cover transition-opacity duration-300"
                            />
                        ) : null}

                        {critical && (
                            <div className="absolute top-3 right-3 bg-red-600 px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg">
                                CRITICAL
                            </div>
                        )}
                    </div>
                )}

                {/* FOOTER */}
                <div className="p-4 border-t border-[#2A2B6B] flex justify-between items-center bg-[#1B1C4A]/40">
                    <div className="flex items-center gap-5">
                        <Vote 
                            complaintId={complaintId} 
                            onVoteSuccess={onVoteSuccess} 
                        />
                        <span className="text-white font-medium">
                            {votes || 0}
                        </span>

                        <button
                            onClick={() => setShowComments(true)}
                            className="text-sm transition flex items-center gap-1 text-gray-300 hover:text-white"
                        >
                            💬 {reviews || 0}
                        </button>
                    </div>

                    <span className="text-xs text-gray-400 max-w-[150px] truncate">
                        📍 {location || "Unknown"}
                    </span>
                </div>
            </div>

            {/* MODALS */}
            {showComments && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        onClick={() => setShowComments(false)}
                    />

                    <div className="relative bg-[#14184B] w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col border border-white/10 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center px-6 py-4 border-b border-white/10">
                            <h3 className="text-white font-semibold text-lg flex items-center gap-2">
                                💬 Comments & Reviews
                            </h3>
                            <button
                                onClick={() => setShowComments(false)}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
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

            <ReportModal 
                isOpen={showReportModal} 
                onClose={() => setShowReportModal(false)}
                complaintId={complaintId}
            />
        </>
    );
});

export default PostCard;

import React, { useEffect, useRef, useState } from "react";
import { FaEllipsisV } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import ReportModal from "../FeedFeatures/ReportModal";
import Review from "../FeedFeatures/Review";
import Vote from "../FeedFeatures/Vote";
import { TiTick } from "react-icons/ti";
import { MdDeleteForever } from "react-icons/md";
import { TbFileReport } from "react-icons/tb";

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
    status,
    onVoteSuccess,
    hasImage,
    showMenuOption = false,
    userId,
    onDeleteSuccess,
}) {
    const navigate = useNavigate();
    const currentUser = useSelector((state) => state.auth.user);
    const isOwner = currentUser && currentUser.user_id === userId;

    const [showResolveModal, setShowResolveModal] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [imageSrc, setImageSrc] = useState(null);
    const [imageLoading, setImageLoading] = useState(false);
    const [avatarSrc, setAvatarSrc] = useState(null);
    const [isVisible, setIsVisible] = useState(false);
    const [actionLoading, setActionLoading] = useState(null);
    const [toast, setToast] = useState(null);
    const [resolveImage, setResolveImage] = useState(null);

    const showToast = (message, type = "error") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 4000);
    };

    const cardRef = useRef(null);
    const menuRef = useRef(null);

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this post?"))
            return;

        try {
            setActionLoading("delete");
            const token = localStorage.getItem("token");

            await axios.delete(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/${complaintId}`,
                { headers: { Authorization: `Bearer ${token}` } },
            );

            setShowMenu(false);
            if (onDeleteSuccess) onDeleteSuccess(complaintId);
        } catch (err) {
            const errorMessage = err.response?.data?.error || "";

            if (
                err.response?.data?.code === "23503" ||
                errorMessage.toLowerCase().includes("foreign key")
            ) {
                showToast("Cannot delete reported complaints");
            } else {
                showToast(errorMessage || "Failed to delete post");
            }
        } finally {
            setActionLoading(null);
        }
    };

    const handleResolve = async () => {
        try {
            setActionLoading("resolve");
            const token = localStorage.getItem("token");
            await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/report/resolve`,
                { complaintId },
                { headers: { Authorization: `Bearer ${token}` } },
            );
            setShowMenu(false);
            showToast("Complaint marked as resolved!", "success");
        } catch (err) {
            showToast(
                err.response?.data?.error || "Failed to resolve complaint",
            );
        } finally {
            setActionLoading(null);
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setShowMenu(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (!avatar) {
            setAvatarSrc("/default-avatar.png");
            return;
        }
        if (typeof avatar === "string") {
            setAvatarSrc(
                avatar.startsWith("data:")
                    ? avatar
                    : `data:image/png;base64,${avatar}`,
            );
        } else {
            setAvatarSrc("/default-avatar.png");
        }
    }, [avatar]);

    useEffect(() => {
        if (!hasImage) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.1, rootMargin: "200px" },
        );

        if (cardRef.current) observer.observe(cardRef.current);

        return () => observer.disconnect();
    }, [hasImage]);

    useEffect(() => {
        if (!complaintId || !isVisible || !hasImage) return;

        let objectUrl;
        const fetchImage = async () => {
            try {
                setImageLoading(true);
                const token = localStorage.getItem("token");

                const response = await fetch(
                    `${import.meta.env.VITE_API_BASE_URL}/api/post/${complaintId}/image`,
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
            <div
                ref={cardRef}
                className="bg-[#1B1C4A] rounded-2xl overflow-hidden shadow-lg mb-8 border border-white/5"
            >
                {/* HEADER */}
                <div className="p-5 border-b border-[#2A2B6B] flex justify-between items-start">
                    <button
                        onClick={() => userId && navigate(`/user/${userId}`)}
                        className={`flex items-center gap-3 mb-3 text-left ${userId ? "hover:opacity-80 cursor-pointer" : "cursor-default"} transition-opacity`}
                    >
                        <img
                            src={avatarSrc}
                            alt={user || "User"}
                            className="w-10 h-10 rounded-full object-cover border border-white/10 flex-shrink-0"
                            onError={(e) => {
                                e.target.onerror = null;
                                setAvatarSrc("/default-avatar.png");
                            }}
                        />
                        <div>
                            <p className="font-semibold text-white hover:underline">
                                {user || "Anonymous"}
                            </p>
                            <p className="text-sm text-gray-400">
                                {timeAgo || "Just now"}
                                {distance && ` • ${distance}`}
                            </p>
                        </div>
                    </button>

                    {showMenuOption && isOwner && (
                        <div className="relative" ref={menuRef}>
                            <button
                                onClick={() => setShowMenu(!showMenu)}
                                className="text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors"
                            >
                                <FaEllipsisV />
                            </button>

                            {showMenu && (
                                <div className="absolute right-0 mt-2 w-52 bg-[#2A2B6B] rounded-xl shadow-2xl border border-white/10 overflow-hidden z-[70] animate-in fade-in slide-in-from-top-2 duration-200">
                                    <button
                                        onClick={() =>
                                            setShowResolveModal(true)
                                        }
                                        disabled={actionLoading === "resolve"}
                                        className="w-full text-left px-4 py-3 text-sm text-green-400 hover:bg-white/5 transition-colors flex items-center gap-2 disabled:opacity-50"
                                    >
                                        <TiTick />{" "}
                                        {actionLoading === "resolve"
                                            ? "Resolving..."
                                            : "Mark as Resolved"}
                                    </button>
                                    <button
                                        onClick={handleDelete}
                                        disabled={actionLoading === "delete"}
                                        className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-white/5 transition-colors flex items-center gap-2 disabled:opacity-50"
                                    >
                                        <MdDeleteForever />
                                        {actionLoading === "delete"
                                            ? "Deleting..."
                                            : "Delete Post"}
                                    </button>
                                    <div className="border-t border-white/10" />
                                    <button
                                        onClick={() => {
                                            setShowMenu(false);
                                            setShowReportModal(true);
                                        }}
                                        className="w-full text-left px-4 py-3 text-sm text-purple-400 hover:bg-white/5 transition-colors flex items-center gap-2"
                                    >
                                        <TbFileReport /> Report Complaint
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

                {hasImage && (
                    <div className="relative min-h-[224px] bg-[#15184A]/50">
                        {imageLoading ? (
                            <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                                <div className="animate-pulse">
                                    Loading image...
                                </div>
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

                    {/* Status replacing Location */}
                    <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium max-w-[150px] truncate border ${
                            status === "Resolved"
                                ? "bg-green-500/10 text-green-400 border-green-500/20"
                                : status === "In Progress"
                                  ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                                  : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                        }`}
                        title={`Status: ${status || "Posted"}`}
                    >
                        {status === "Resolved"
                            ? "✅"
                            : status === "In Progress"
                              ? "⏳"
                              : "📝"}{" "}
                        {status || "Posted"}
                    </span>
                </div>
            </div>

            {toast && (
                <div
                    className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-5 py-3 rounded-2xl shadow-2xl border backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-300 ${
                        toast.type === "success"
                            ? "bg-green-900/80 border-green-500/40 text-green-300"
                            : "bg-red-900/80 border-red-500/40 text-red-300"
                    }`}
                >
                    <span className="text-lg">
                        {toast.type === "success" ? "✅" : "⚠️"}
                    </span>
                    <p className="text-sm font-medium">{toast.message}</p>
                    <button
                        onClick={() => setToast(null)}
                        className="ml-2 opacity-60 hover:opacity-100 transition-opacity text-xs"
                    >
                        ✕
                    </button>
                </div>
            )}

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
            {showResolveModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center">
                    <div
                        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                        onClick={() => setShowResolveModal(false)}
                    />

                    <div className="relative bg-[#1B1C4A] rounded-2xl p-6 w-full max-w-md shadow-2xl border border-white/10">
                        <h2 className="text-white text-lg font-semibold mb-4">
                            📸 Upload Resolution Proof
                        </h2>

                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setResolveImage(e.target.files[0])}
                            className="w-full text-sm text-gray-300 mb-4"
                        />

                        {resolveImage && (
                            <img
                                src={URL.createObjectURL(resolveImage)}
                                alt="Preview"
                                className="w-full h-40 object-cover rounded-lg mb-4"
                            />
                        )}

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowResolveModal(false);
                                    setResolveImage(null);
                                }}
                                className="px-4 py-2 bg-gray-600/30 text-gray-300 rounded-lg"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={async () => {
                                    if (!resolveImage) {
                                        showToast("Please upload image proof");
                                        return;
                                    }

                                    try {
                                        setActionLoading("resolve");
                                        const token =
                                            localStorage.getItem("token");

                                        const formData = new FormData();
                                        formData.append(
                                            "complaintId",
                                            complaintId,
                                        );
                                        formData.append(
                                            "img_proof",
                                            resolveImage,
                                        );

                                        await axios.post(
                                            `${import.meta.env.VITE_API_BASE_URL}/api/complaint/report/resolve`,
                                            formData,
                                            {
                                                headers: {
                                                    Authorization: `Bearer ${token}`,
                                                },
                                            },
                                        );

                                        setShowResolveModal(false);
                                        setResolveImage(null);
                                        showToast(
                                            "Resolved successfully!",
                                            "success",
                                        );
                                    } catch (err) {
                                        showToast(
                                            err.response?.data?.error ||
                                                "Failed to resolve complaint",
                                        );
                                    } finally {
                                        setActionLoading(null);
                                    }
                                }}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg"
                            >
                                Confirm Resolve
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
});

export default PostCard;

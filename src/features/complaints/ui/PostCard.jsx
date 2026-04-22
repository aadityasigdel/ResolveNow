import React, { useEffect, useRef, useState } from "react";
import {
    FaCheckCircle,
    FaClock,
    FaCloudUploadAlt,
    FaCommentDots,
    FaEllipsisV,
    FaExclamationTriangle,
    FaRegEdit,
    FaTimes,
} from "react-icons/fa";

import { MdDeleteForever } from "react-icons/md";
import { TbFileReport } from "react-icons/tb";
import { TiTick } from "react-icons/ti";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import useDeleteData from "../../../hooks/DeleteData";
import usePostData from "../../../hooks/PostData";
import FlagComplaintModal from "../feed/FlagComplaintModal";
import ReportModal from "../feed/ReportModal";
import Review from "../feed/Review";
import Vote from "../feed/Vote";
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
    onReviewSuccess,
    onLoadReviewCount,
}) {
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);
    const currentUser = useSelector((state) => state.auth.user);
    const isOwner = currentUser && currentUser.user_id === userId;

    const {
        deleteData: deleteComplaint,
        loading: deleteLoading,
        responseError: deleteError,
    } = useDeleteData();
    const {
        postData: postResolve,
        loading: resolveLoading,
        responseError: resolveError,
        result: resolveResult,
    } = usePostData();

    const [showResolveModal, setShowResolveModal] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [showFlagModal, setShowFlagModal] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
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
        try {
            setActionLoading("delete");
            await deleteComplaint(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/${complaintId}`,
                token,
            );

            if (!deleteError) {
                setShowMenu(false);
                setShowDeleteConfirm(false);
                if (onDeleteSuccess) onDeleteSuccess(complaintId);
            } else {
                const errorMessage = deleteError;
                if (errorMessage?.toLowerCase().includes("foreign key")) {
                    showToast("Cannot delete reported complaints");
                } else {
                    showToast(errorMessage || "Failed to delete post");
                }
            }
        } catch (err) {
            showToast(err.message || "Failed to delete post");
        } finally {
            setActionLoading(null);
        }
    };

    const openDeleteConfirm = () => {
        setShowMenu(false);
        setShowDeleteConfirm(true);
    };

    const handleResolve = async () => {
        try {
            setActionLoading("resolve");
            const res = await postResolve(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/report/resolve`,
                { complaintId },
                token,
            );

            if (res) {
                setShowMenu(false);
                showToast("Complaint marked as resolved!", "success");
            }
        } catch (err) {
            showToast(err.message || "Failed to resolve complaint");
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
    }, [complaintId, isVisible, hasImage, token]);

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
                                {user}
                            </p>
                            <p className="text-sm text-gray-400">
                                {timeAgo || "Just now"}
                                {distance && ` • ${distance}`}
                            </p>
                        </div>
                    </button>

                    {showMenuOption && (
                        <div className="relative" ref={menuRef}>
                            <button
                                onClick={() => setShowMenu(!showMenu)}
                                className="text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors"
                            >
                                <FaEllipsisV />
                            </button>

                            {showMenu && (
                                <div className="absolute right-0 mt-2 w-52 bg-[#2A2B6B] rounded-xl shadow-2xl border border-white/10 overflow-hidden z-[70] animate-in fade-in slide-in-from-top-2 duration-200">
                                    {isOwner && (
                                        <>
                                            <button
                                                onClick={() =>
                                                    setShowResolveModal(true)
                                                }
                                                disabled={
                                                    actionLoading === "resolve"
                                                }
                                                className="w-full text-left px-4 py-3 text-sm text-green-400 hover:bg-white/5 transition-colors flex items-center gap-2 disabled:opacity-50"
                                            >
                                                <TiTick />{" "}
                                                {actionLoading === "resolve"
                                                    ? "Resolving..."
                                                    : "Mark as Resolved"}
                                            </button>

                                            <div className="border-t border-white/10" />
                                        </>
                                    )}
                                    {isOwner &&
                                        ![
                                            "Reported",
                                            "Noticed",
                                            "Resolved",
                                            "Declined",
                                        ].includes(status) && (
                                            <button
                                                onClick={openDeleteConfirm}
                                                disabled={
                                                    actionLoading === "delete"
                                                }
                                                className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-white/5 transition-colors flex items-center gap-2 disabled:opacity-50"
                                            >
                                                <MdDeleteForever />
                                                {actionLoading === "delete"
                                                    ? "Deleting..."
                                                    : "Delete Post"}
                                            </button>
                                        )}

                                    {isOwner && (
                                        <button
                                            onClick={() => {
                                                setShowMenu(false);
                                                setShowReportModal(true);
                                            }}
                                            className="w-full text-left px-4 py-3 text-sm text-purple-400 hover:bg-white/5 transition-colors flex items-center gap-2"
                                        >
                                            <TbFileReport /> Report Complaint
                                        </button>
                                    )}

                                    {!isOwner && (
                                        <button
                                            onClick={() => {
                                                setShowMenu(false);
                                                setShowFlagModal(true);
                                            }}
                                            className="w-full text-left px-4 py-3 text-sm text-rose-400 hover:bg-white/5 transition-colors flex items-center gap-2"
                                        >
                                            <TbFileReport /> Flag Complaint
                                        </button>
                                    )}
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
                            <FaCommentDots /> {reviews || 0}
                        </button>

                        {!isOwner && (
                            <button
                                onClick={() => setShowFlagModal(true)}
                                className="text-sm transition flex items-center gap-1 text-rose-300 hover:text-rose-200"
                                title="Flag complaint"
                            >
                                <TbFileReport /> Flag
                            </button>
                        )}
                    </div>

                    <span
                        className={`text-xs px-2.5 py-1 rounded-full font-medium max-w-[150px] truncate border flex items-center gap-1 ${
                            status === "Resolved"
                                ? "bg-green-500/10 text-green-400 border-green-500/20"
                                : status === "In Progress"
                                  ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                                  : "bg-blue-500/10 text-blue-400 border-blue-500/20"
                        }`}
                    >
                        {status === "Resolved" ? (
                            <FaCheckCircle />
                        ) : status === "In Progress" ? (
                            <FaClock />
                        ) : (
                            <FaRegEdit />
                        )}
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
                        {toast.type === "success" ? (
                            <FaCheckCircle />
                        ) : (
                            <FaExclamationTriangle />
                        )}
                    </span>
                    <p className="text-sm font-medium">{toast.message}</p>
                    <button
                        onClick={() => setToast(null)}
                        className="ml-2 opacity-60 hover:opacity-100 transition-opacity text-xs"
                    >
                        <FaTimes />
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
                                <FaCommentDots /> Comments & Reviews
                            </h3>
                            <button
                                onClick={() => setShowComments(false)}
                                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">
                            <Review
                                complaintId={complaintId}
                                onReviewSuccess={onReviewSuccess}
                                onLoadReviewCount={onLoadReviewCount}
                            />
                        </div>
                    </div>
                </div>
            )}

            {showResolveModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity"
                        onClick={() => {
                            setShowResolveModal(false);
                            setResolveImage(null);
                        }}
                    />

                    <div className="relative bg-[#1B1C4A] rounded-2xl p-6 w-full max-w-md shadow-2xl border border-white/10 overflow-hidden">
                        <div className="mb-6">
                            <h2 className="text-white text-xl font-bold flex items-center gap-2">
                                Resolution Proof
                            </h2>
                            <p className="text-slate-400 text-sm mt-1">
                                Please upload an image showing the completed
                                work.
                            </p>
                        </div>

                        {!resolveImage ? (
                            <label className="flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-slate-700 rounded-2xl cursor-pointer hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all group">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <p className="text-sm flex gap-x-2 text-slate-400">
                                        <FaCloudUploadAlt /> Click to upload or
                                        drag and drop
                                    </p>
                                </div>
                                <input
                                    type="file"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={(e) =>
                                        e.target.files?.[0] &&
                                        setResolveImage(e.target.files[0])
                                    }
                                />
                            </label>
                        ) : (
                            <div className="relative group rounded-2xl overflow-hidden border border-white/10 bg-slate-900">
                                <img
                                    src={URL.createObjectURL(resolveImage)}
                                    alt="Preview"
                                    onLoad={(e) =>
                                        URL.revokeObjectURL(e.target.src)
                                    }
                                    className="w-full h-44 object-contain transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                                    <button
                                        onClick={() => setResolveImage(null)}
                                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider"
                                    >
                                        Remove & Replace
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-3 mt-8">
                            <button
                                onClick={() => {
                                    setShowResolveModal(false);
                                    setResolveImage(null);
                                }}
                                className="flex-1 px-4 py-3 text-sm font-medium rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={async () => {
                                    if (!resolveImage)
                                        return showToast(
                                            "Please upload image proof",
                                        );

                                    try {
                                        setActionLoading("resolve");
                                        const formData = new FormData();
                                        formData.append(
                                            "complaintId",
                                            complaintId,
                                        );
                                        formData.append(
                                            "img_proof",
                                            resolveImage,
                                        );

                                        const res = await postResolve(
                                            `${import.meta.env.VITE_API_BASE_URL}/api/complaint/report/resolve`,
                                            formData,
                                            token,
                                        );

                                        if (res) {
                                            showToast(
                                                "Resolved successfully!",
                                                "success",
                                            );
                                            setShowResolveModal(false);
                                            setResolveImage(null);
                                        } else {
                                            showToast(
                                                resolveError ||
                                                    "Failed to resolve",
                                            );
                                        }
                                    } catch (err) {
                                        showToast(
                                            err.message || "Failed to resolve",
                                        );
                                    } finally {
                                        setActionLoading(null);
                                    }
                                }}
                                disabled={
                                    actionLoading === "resolve" || !resolveImage
                                }
                                className="flex-[1.5] px-4 py-3 text-sm font-bold rounded-xl bg-gradient-to-r cursor-pointer from-[#0EA5E9] to-[#6D28D9]  text-white shadow-lg hover:brightness-110 transition-all disabled:opacity-40 disabled:grayscale disabled:cursor-not-allowed"
                            >
                                {actionLoading === "resolve" ? (
                                    <span className="flex items-center justify-center gap-2">
                                        Processing...
                                    </span>
                                ) : (
                                    "Confirm Resolve"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDeleteConfirm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
                        onClick={() => setShowDeleteConfirm(false)}
                    />

                    <div className="relative bg-[#1B1C4A] rounded-2xl p-6 w-full max-w-md shadow-2xl border border-white/10 overflow-hidden">
                        <h2 className="text-white text-xl font-bold">Delete Complaint</h2>
                        <p className="text-slate-300 text-sm mt-2">
                            Are you sure you want to delete this complaint? This action cannot be undone.
                        </p>

                        <div className="flex gap-3 mt-8">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                disabled={actionLoading === "delete"}
                                className="flex-1 px-4 py-3 text-sm font-medium rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleDelete}
                                disabled={actionLoading === "delete"}
                                className="flex-[1.2] px-4 py-3 text-sm font-bold rounded-xl bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg hover:brightness-110 transition-all disabled:opacity-40 disabled:grayscale disabled:cursor-not-allowed"
                            >
                                {actionLoading === "delete" ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showReportModal && (
                <ReportModal
                    isOpen={true}
                    complaintId={complaintId}
                    onClose={() => setShowReportModal(false)}
                    onSuccess={() => {
                        setShowReportModal(false);
                        showToast("Complaint reported successfully", "success");
                    }}
                />
            )}

            {showFlagModal && (
                <FlagComplaintModal
                    isOpen={true}
                    complaintId={complaintId}
                    onClose={() => setShowFlagModal(false)}
                    onSuccess={() => {
                        setShowFlagModal(false);
                        showToast("Flag submitted for moderation", "success");
                    }}
                />
            )}
        </>
    );
});

export default PostCard;

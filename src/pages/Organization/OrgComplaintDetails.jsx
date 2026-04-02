import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
    FiArrowLeft,
    FiCheckCircle,
    FiXCircle,
    FiAlertCircle,
} from "react-icons/fi";
import Navbar from "../../components/layout/Navbar";
import useFetchData from "../../hooks/FetchData";
import usePostData from "../../hooks/PostData";

const API_URL = import.meta.env.VITE_API_BASE_URL + "";

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
    const styles = {
        Pending: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
        Noticed: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
        Declined: "bg-red-500/20 text-red-300 border-red-500/30",
        Resolved: "bg-green-500/20 text-green-300 border-green-500/30",
    };
    return (
        <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${styles[status] ?? "bg-gray-500/20 text-gray-300 border-gray-500/30"}`}
        >
            {status}
        </span>
    );
}

// ─── Decline Modal ────────────────────────────────────────────────────────────
function DeclineModal({ onConfirm, onCancel, loading }) {
    const [reason, setReason] = useState("");
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-[#0f142e] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
                <div className="flex items-center gap-2 mb-4">
                    <FiXCircle className="text-red-400 text-xl" />
                    <h2 className="text-lg font-semibold text-red-400">
                        Decline Complaint
                    </h2>
                </div>

                <p className="text-gray-400 text-sm mb-4">
                    Please provide a reason for declining this complaint. The
                    user will be notified.
                </p>

                <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Enter reason for declining..."
                    rows={4}
                    className="w-full px-4 py-3 bg-[#1B1C4A] border border-white/10 rounded-xl
                        focus:outline-none focus:ring-2 focus:ring-red-500 text-sm resize-none mb-5"
                />

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        disabled={loading}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(reason)}
                        disabled={loading || reason.trim().length < 3}
                        className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400
                            rounded-lg text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        {loading ? "Declining…" : "Confirm Decline"}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────
function ConfirmModal({ message, onConfirm, onCancel, loading, confirmColor = "from-[#0EA5E9] to-[#6D28D9]" }) {
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-[#0f142e] border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
                <div className="flex items-center gap-2 mb-3">
                    <FiAlertCircle className="text-yellow-400 text-xl" />
                    <h2 className="text-lg font-semibold">Confirm Action</h2>
                </div>
                <p className="text-gray-400 text-sm mb-6">{message}</p>
                <div className="flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        disabled={loading}
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className={`px-4 py-2 bg-gradient-to-r ${confirmColor} hover:opacity-90
                            rounded-lg text-sm transition-all disabled:opacity-40`}
                    >
                        {loading ? "Processing…" : "Confirm"}
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function OrgComplaintDetails() {
    const { complaintId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);
    const user = useSelector((state) => state.auth.user);

    const { fetchData, result, loading, responseError } = useFetchData();
    const { postData, loading: actionLoading } = usePostData();

    const [showMarkConfirm, setShowMarkConfirm] = useState(false);
    const [showDeclineModal, setShowDeclineModal] = useState(false);
    const [showResolveConfirm, setShowResolveConfirm] = useState(false);
    const [actionFeedback, setActionFeedback] = useState(null); // { type: 'success'|'error', msg }
    const [localStatus, setLocalStatus] = useState(null); // optimistic update

    // Fetch complaint details via admin route (read-only info)
    useEffect(() => {
        if (token && complaintId) {
            fetchData(`${API_URL}/admin/complaints/${complaintId}`, token);
        }
    }, [complaintId, token]);

    const complaint = result?.complaint;
    const status = localStatus ?? complaint?.status;

    // ── Actions ───────────────────────────────────────────────────────────────
    const handleMarkConfirm = async () => {
        try {
            await postData(
                `${API_URL}/org/report/mark`,
                {
                    reportId: Number(complaintId),
                    userId: complaint?.user_id ?? user?.user_id,
                },
                token,
            );
            setLocalStatus("Noticed");
            setActionFeedback({
                type: "success",
                msg: "Complaint marked as Noticed.",
            });
        } catch {
            setActionFeedback({
                type: "error",
                msg: "Failed to mark complaint. Please try again.",
            });
        } finally {
            setShowMarkConfirm(false);
        }
    };

    const handleDeclineConfirm = async (reason) => {
        try {
            await postData(
                `${API_URL}/org/report/decline`,
                { reportId: Number(complaintId), reason },
                token,
            );
            setLocalStatus("Declined");
            setActionFeedback({
                type: "success",
                msg: "Complaint has been declined.",
            });
        } catch {
            setActionFeedback({
                type: "error",
                msg: "Failed to decline complaint. Please try again.",
            });
        } finally {
            setShowDeclineModal(false);
        }
    };

    const handleResolveConfirm = async () => {
        try {
            await postData(
                `${API_URL}/api/complaint/report/resolve`,
                { complaintId: Number(complaintId) },
                token,
            );
            setLocalStatus("Resolved");
            setActionFeedback({
                type: "success",
                msg: "Complaint successfully marked as Resolved.",
            });
        } catch {
            setActionFeedback({
                type: "error",
                msg: "Failed to resolve complaint. Please try again.",
            });
        } finally {
            setShowResolveConfirm(false);
        }
    };

    const canMarkOrDecline = status === "Posted" || status === "Pending" || status === "Reported";
    const canResolve = status === "Noticed";

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <Navbar />

            {/* Modals */}
            {showMarkConfirm && (
                <ConfirmModal
                    message="Are you sure you want to mark this complaint as Noticed? The user will be notified."
                    onConfirm={handleMarkConfirm}
                    onCancel={() => setShowMarkConfirm(false)}
                    loading={actionLoading}
                />
            )}
            {showResolveConfirm && (
                <ConfirmModal
                    message="Are you sure you want to mark this complaint as Resolved? This action signifies the issue has been addressed."
                    onConfirm={handleResolveConfirm}
                    onCancel={() => setShowResolveConfirm(false)}
                    loading={actionLoading}
                    confirmColor="from-green-600 to-green-500"
                />
            )}

            <div className="max-w-3xl mx-auto p-6">
                {/* Back button */}
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors group"
                >
                    <FiArrowLeft className="group-hover:-translate-x-1 transition-transform" />
                    Back to Complaints
                </button>

                {/* Loading / Error */}
                {loading && (
                    <div className="flex items-center justify-center py-24">
                        <div className="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                    </div>
                )}
                {responseError && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-center">
                        {responseError}
                    </div>
                )}

                {/* Action feedback banner */}
                {actionFeedback && (
                    <div
                        className={`flex items-center gap-3 p-4 rounded-xl border mb-6
                        ${
                            actionFeedback.type === "success"
                                ? "bg-green-500/10 border-green-500/30 text-green-400"
                                : "bg-red-500/10 border-red-500/30 text-red-400"
                        }`}
                    >
                        {actionFeedback.type === "success" ? (
                            <FiCheckCircle className="shrink-0" />
                        ) : (
                            <FiAlertCircle className="shrink-0" />
                        )}
                        <p className="text-sm">{actionFeedback.msg}</p>
                        <button
                            onClick={() => setActionFeedback(null)}
                            className="ml-auto text-xs opacity-60 hover:opacity-100"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {complaint && (
                    <div className="space-y-6">
                        {/* ── Title + Status + Actions ─────────────────────── */}
                        <div className="bg-[#1B1C4A]/60 rounded-2xl border border-white/10 p-6">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <h1 className="text-2xl font-bold mb-2">
                                        {complaint.title}
                                    </h1>
                                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400">
                                        <StatusBadge status={status} />
                                        <span>
                                            ID: #{complaint.complaint_id}
                                        </span>
                                        {complaint.priority && (
                                            <span className="capitalize">
                                                Priority: {complaint.priority}
                                            </span>
                                        )}
                                        {complaint.category && (
                                            <span>
                                                Category: {complaint.category}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Action buttons — only shown when status allows */}
                                {canMarkOrDecline && (
                                    <div className="flex gap-3 shrink-0">
                                        <button
                                            onClick={() =>
                                                setShowMarkConfirm(true)
                                            }
                                            disabled={actionLoading}
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
                                                bg-cyan-500/20 border border-cyan-500/40 text-cyan-300
                                                hover:bg-cyan-500/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                        >
                                            <FiCheckCircle /> Mark as Noticed
                                        </button>
                                        <button
                                            onClick={() =>
                                                setShowDeclineModal(true)
                                            }
                                            disabled={actionLoading}
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
                                                bg-red-500/20 border border-red-500/40 text-red-300
                                                hover:bg-red-500/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                        >
                                            <FiXCircle /> Decline
                                        </button>
                                    </div>
                                )}

                                {canResolve && (
                                    <div className="flex gap-3 shrink-0">
                                        <button
                                            onClick={() =>
                                                setShowResolveConfirm(true)
                                            }
                                            disabled={actionLoading}
                                            className="flex items-center gap-2 px-6 py-2 rounded-xl text-sm font-bold
                                                bg-green-500/20 border border-green-500/40 text-green-300
                                                hover:bg-green-500/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                        >
                                            <FiCheckCircle /> Resolve Complaint
                                        </button>
                                    </div>
                                )}

                                {!canMarkOrDecline && !canResolve && (
                                    <span className="text-xs text-gray-500 italic self-end bg-gray-800/40 px-3 py-1 rounded-full border border-white/5">
                                        No actions available for this status
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* ── Description ──────────────────────────────────── */}
                        <div className="bg-[#1B1C4A]/60 rounded-2xl border border-white/10 p-6">
                            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
                                Description
                            </h2>
                            <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">
                                {complaint.description}
                            </p>
                        </div>

                        {/* ── Location ─────────────────────────────────────── */}
                        {complaint.address && (
                            <div className="bg-[#1B1C4A]/60 rounded-2xl border border-white/10 p-6">
                                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
                                    Location
                                </h2>
                                <p className="text-gray-200">
                                    {complaint.address}
                                </p>
                            </div>
                        )}

                        {/* ── Reported By ───────────────────────────────────── */}
                        <div className="bg-[#1B1C4A]/60 rounded-2xl border border-white/10 p-6">
                            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4">
                                Reported By
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-500 mb-1">Name</p>
                                    <p className="text-white font-medium">
                                        {complaint.user_name ?? "—"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-500 mb-1">Email</p>
                                    <p className="text-white font-medium">
                                        {complaint.user_email ?? "—"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-gray-500 mb-1">
                                        Contact
                                    </p>
                                    <p className="text-white font-medium">
                                        {complaint.contact_number ?? "—"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* ── Organisation Info ─────────────────────────────── */}
                        {(complaint.org_type || complaint.org_description) && (
                            <div className="bg-[#1B1C4A]/60 rounded-2xl border border-white/10 p-6">
                                <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4">
                                    Organisation
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-500 mb-1">
                                            Type
                                        </p>
                                        <p className="text-white font-medium">
                                            {complaint.org_type ?? "—"}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500 mb-1">
                                            Description
                                        </p>
                                        <p className="text-white font-medium">
                                            {complaint.org_description ?? "—"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── Submission Date ───────────────────────────────── */}
                        <p className="text-xs text-gray-500 text-right">
                            Submitted:{" "}
                            {complaint.submission_date
                                ? new Date(
                                      complaint.submission_date,
                                  ).toLocaleString()
                                : "—"}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

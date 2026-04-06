import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";

import SIDEBAR_MENU from "../../constants/OrganizationMenu";
import OrgComplaintTable from "../../features/organization/components/OrgComplaintTable";
import Sidebar from "../../components/ui/Sidebar";
import usePostData from "../../hooks/PostData";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";

export default function OrgComplaintManagement() {
    const token = useSelector((state) => state.auth.token);
    const user = useSelector((state) => state.auth.user);
    const organizationId = user?.user_id;

    const { postData, result, responseError, loading } = usePostData();

    const [actionLoading, setActionLoading] = useState(null);
    const [activeMenu, setActiveMenu] = useState("complaints");
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [showMarkConfirm, setShowMarkConfirm] = useState(false);
    const [showDeclineModal, setShowDeclineModal] = useState(false);
    const [showResolveConfirm, setShowResolveConfirm] = useState(false);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [declineReason, setDeclineReason] = useState("");
    const nav = useNavigate();

    const limit = 5;

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (token && organizationId) {
                postData(
                    import.meta.env.VITE_API_BASE_URL + "/org/complaints/all",
                    {
                        organization_id: organizationId,
                        page,
                        limit,
                        search: searchTerm,
                        status: statusFilter,
                    },
                    token,
                );
            }
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [token, organizationId, page, searchTerm, statusFilter]);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    const complaints = useMemo(() => result?.complaints || [], [result]);
    const totalPages = useMemo(() => result?.totalPages || 1, [result]);
    const totalItems = useMemo(() => result?.total || 0, [result]);

    const handleMarkClick = (complaintId, userId) => {
        setSelectedComplaint({ complaintId, userId });
        setShowMarkConfirm(true);
    };

    const confirmMark = async () => {
        if (!selectedComplaint) return;

        setActionLoading(selectedComplaint.complaintId);

        try {
            const success = await postData(
                import.meta.env.VITE_API_BASE_URL + "/org/report/mark",
                {
                    reportId: selectedComplaint.complaintId,
                    userId: selectedComplaint.userId,
                },
                token,
            );

            if (success) {
                postData(
                    import.meta.env.VITE_API_BASE_URL + "/org/complaints/all",
                    {
                        organization_id: organizationId,
                        page,
                        limit,
                        search: searchTerm,
                        status: statusFilter,
                    },
                    token,
                );
            }
        } catch {
            console.error("Failed to mark");
        } finally {
            setActionLoading(null);
            setShowMarkConfirm(false);
            setSelectedComplaint(null);
        }
    };

    const handleDeclineClick = (complaintId) => {
        setSelectedComplaint({ complaintId });
        setShowDeclineModal(true);
    };

    const confirmDecline = async () => {
        if (!declineReason.trim()) return;

        setActionLoading(selectedComplaint.complaintId);

        try {
            const success = await postData(
                import.meta.env.VITE_API_BASE_URL + "/org/report/decline",
                {
                    reportId: selectedComplaint.complaintId,
                    reason: declineReason,
                },
                token,
            );

            if (success) {
                postData(
                    import.meta.env.VITE_API_BASE_URL + "/org/complaints/all",
                    {
                        organization_id: organizationId,
                        page,
                        limit,
                        search: searchTerm,
                        status: statusFilter,
                    },
                    token,
                );
            }
        } catch {
            console.error("Decline failed");
        } finally {
            setActionLoading(null);
            setShowDeclineModal(false);
            setSelectedComplaint(null);
            setDeclineReason("");
        }
    };

    const handleResolveClick = (complaintId) => {
        setSelectedComplaint({ complaintId });
        setShowResolveConfirm(true);
    };

    const confirmResolve = async () => {
        if (!selectedComplaint) return;

        setActionLoading(selectedComplaint.complaintId);

        try {
            const res = await postData(
                import.meta.env.VITE_API_BASE_URL + "/api/complaint/report/resolve",
                {
                    complaintId: selectedComplaint.complaintId,
                },
                token,
            );

            if (res) {
                // Refresh data
                postData(
                    import.meta.env.VITE_API_BASE_URL + "/org/complaints/all",
                    {
                        organization_id: organizationId,
                        page,
                        limit,
                        search: searchTerm,
                        status: statusFilter,
                    },
                    token,
                );
                toast.success("Complaint resolved successfully!");
            }
        } catch {
            console.error("Resolve failed");
            toast.error("Failed to resolve complaint");
        } finally {
            setActionLoading(null);
            setShowResolveConfirm(false);
            setSelectedComplaint(null);
        }
    };

    const clearFilters = () => {
        setSearchTerm("");
        setStatusFilter("");
        setPage(1);
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Organization"
            />

            {showMarkConfirm && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
                    <div className="bg-[#0f142e] border border-white/10 rounded-xl p-6 w-96">
                        <h2 className="text-lg font-semibold mb-3">
                            Confirm Action
                        </h2>

                        <p className="text-gray-400 mb-6">
                            Are you sure you want to mark this complaint as
                            Noticed?
                        </p>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowMarkConfirm(false)}
                                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={confirmMark}
                                className="px-4 py-2 bg-gradient-to-r cursor-pointer from-[#0EA5E9] to-[#6D28D9] rounded-lg"
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDeclineModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
                    <div className="bg-[#0f142e] border border-white/10 rounded-xl p-6 w-[420px]">
                        <h2 className="text-lg font-semibold text-red-400 mb-4">
                            Decline Complaint
                        </h2>

                        <textarea
                            value={declineReason}
                            onChange={(e) => setDeclineReason(e.target.value)}
                            placeholder="Enter reason for declining..."
                            rows={4}
                            className="w-full px-4 py-2 bg-[#1B1C4A] border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 mb-6"
                        />

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowDeclineModal(false);
                                    setDeclineReason("");
                                }}
                                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={confirmDecline}
                                className="px-4 py-2 bg-gradient-to-r cursor-pointer from-[#0EA5E9] to-[#6D28D9] rounded-lg"
                            >
                                Confirm Decline
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showResolveConfirm && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
                    <div className="bg-[#0f142e] border border-white/10 rounded-xl p-6 w-96">
                        <h2 className="text-lg font-semibold mb-3">
                            Confirm Resolution
                        </h2>

                        <p className="text-gray-400 mb-6">
                            Are you sure this complaint has been resolved? This action cannot be undone.
                        </p>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowResolveConfirm(false)}
                                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={confirmResolve}
                                className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded-lg cursor-pointer transition-colors"
                            >
                                Confirm Resolve
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <main className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold mb-6">
                        Organization Complaints
                    </h1>

                    {/* 🔎 Search & Filter Bar */}
                    <div className="bg-[#0f142e] rounded-xl border border-white/10 p-5 mb-6">
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                            {/* Search */}
                            <input
                                type="text"
                                placeholder="Search by title..."
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setPage(1);
                                }}
                                className="flex-1 px-4 py-2 bg-[#1B1C4A] border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />

                            {/* Status Filter */}
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(1);
                                }}
                                className="px-4 py-2 bg-[#1B1C4A] border border-white/10 rounded-lg focus:outline-none"
                            >
                                <option value="">All Status</option>
                                <option value="Posted">Posted</option>
                                <option value="Noticed">Noticed</option>
                                <option value="Declined">Declined</option>
                                <option value="Pending">Pending</option>
                                <option value="Resolved">Resolved</option>
                            </select>

                            {/* Clear Button */}
                            <button
                                onClick={clearFilters}
                                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
                            >
                                Clear
                            </button>
                        </div>

                        {/* Result Count */}
                        <p className="text-gray-400 text-sm mt-4">
                            Showing {complaints.length} of {totalItems} total results
                        </p>
                    </div>

                    {/* Table */}
                    {complaints.length > 0 ? (
                        <div className="bg-[#0f142e] rounded-lg border border-white/10 p-4">
                            <OrgComplaintTable
                                complaints={complaints}
                                onMark={handleMarkClick}
                                onDecline={handleDeclineClick}
                                onResolve={handleResolveClick}
                                disabled={actionLoading}
                                
                            />
                        </div>
                    ) : (
                        !loading && (
                            <div className="text-center py-12 bg-gray-800 rounded-lg border border-gray-700">
                                <p className="text-gray-400 text-lg">
                                    No complaints found.
                                </p>
                            </div>
                        )
                    )}

                    {/* Pagination */}
                    {totalItems > 0 && (
                        <div className="mt-8 flex flex-col items-center gap-4">
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page === 1 || loading}
                                    className="flex items-center gap-1 px-4 py-2 bg-gray-800/60 border border-white/5 rounded-lg text-sm font-medium hover:bg-gray-700/80 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    Previous
                                </button>

                                <div className="flex items-center gap-1">
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                        <button
                                            key={p}
                                            onClick={() => setPage(p)}
                                            className={`w-9 h-9 rounded-lg text-sm font-semibold transition-all border ${
                                                p === page
                                                    ? "bg-indigo-500/30 border-indigo-500/50 text-white shadow-lg"
                                                    : "bg-gray-800/40 border-gray-700/50 text-gray-300 hover:bg-indigo-500/20 hover:border-indigo-400/40"
                                            }`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={page >= totalPages || loading}
                                    className="flex items-center gap-1 px-4 py-2 bg-gray-800/60 border border-white/5 rounded-lg text-sm font-medium hover:bg-gray-700/80 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    Next
                                </button>
                            </div>
                            <p className="text-xs text-gray-500">
                                Page {page} of {totalPages}
                            </p>
                        </div>
                    )}

               
                </div>
            </main>
        </div>
    );
}

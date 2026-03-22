import { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import ComplaintTable from "../../features/admin/components/AdminLayout/Complaint/ComplaintTable.jsx";
import SIDEBAR_MENU from "../../constants/AdminMenu";
import Sidebar from "../../components/ui/Sidebar.jsx";
import usePutData from "../../hooks/PutData.js";
import { toast } from "react-hot-toast";

export default function ComplaintManagement() {
    const token = useSelector((state) => state.auth.token);

    const [complaints, setComplaints] = useState([]);
    const [activeMenu, setActiveMenu] = useState("Complaints");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [dateFilter, setDateFilter] = useState("");

    const { putData, loading: putLoading, responseError } = usePutData();
    const navigate = useNavigate();

    const handleComplaintClick = (complaintId) => {
        navigate(`/admin/complaint/${complaintId}`);
    };

    const fetchComplaints = useCallback(
        async (page = 1) => {
            setLoading(true);
            setError(null);

            try {
                const res = await fetch(
                    `${import.meta.env.VITE_API_BASE_URL}/admin/complaints?page=${page}&limit=8`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    },
                );

                if (!res.ok)
                    throw new Error(`HTTP error! status: ${res.status}`);

                const data = await res.json();

                if (data.success) {
                    setComplaints(data.complaints || data.data);
                    const pagination = data.pagination || {};
                    setCurrentPage(pagination.currentPage || 1);
                    setTotalPages(pagination.totalPages || 1);
                    setTotalItems(pagination.totalItems || 0);
                } else {
                    const errMsg = data.message || "Failed to fetch complaints";
                    setError(errMsg);
                    toast.error(errMsg);
                }
            } catch (err) {
                console.error(err);
                const errMsg = err.message || "Server error";
                setError(errMsg);
                toast.error(errMsg);
            } finally {
                setLoading(false);
            }
        },
        [token],
    );

    useEffect(() => {
        fetchComplaints(1);
    }, [fetchComplaints]);

    const filteredComplaints = useMemo(() => {
        return complaints.filter((complaint) => {
            const matchesSearch =
                !search ||
                complaint.title?.toLowerCase().includes(search.toLowerCase()) ||
                complaint.description
                    ?.toLowerCase()
                    .includes(search.toLowerCase());

            const matchesStatus =
                !statusFilter || complaint.status === statusFilter;

            const matchesCategory =
                !categoryFilter || complaint.category === categoryFilter;

            let matchesDate = true;
            if (dateFilter && complaint.createdAt) {
                const complaintDate = new Date(complaint.createdAt);
                const today = new Date();

                switch (dateFilter) {
                    case "today":
                        matchesDate =
                            complaintDate.toDateString() ===
                            today.toDateString();
                        break;
                    case "week": {
                        const weekAgo = new Date();
                        weekAgo.setDate(today.getDate() - 7);
                        matchesDate = complaintDate >= weekAgo;
                        break;
                    }
                    case "month": {
                        const monthAgo = new Date();
                        monthAgo.setMonth(today.getMonth() - 1);
                        matchesDate = complaintDate >= monthAgo;
                        break;
                    }
                    default:
                        matchesDate = true;
                }
            }

            return (
                matchesSearch && matchesStatus && matchesCategory && matchesDate
            );
        });
    }, [complaints, search, statusFilter, categoryFilter, dateFilter]);

    const handleStatusChange = async (complaintId, status) => {
        try {
            await putData(
                `${import.meta.env.VITE_API_BASE_URL}/admin/complaints/${complaintId}/status`,
                { status },
                token,
            );
            toast.success(`Status updated to ${status}`);
            fetchComplaints(currentPage);
        } catch (err) {
            toast.error("Failed to update status.");
            console.error("Failed to update status:", err);
        }
    };

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            fetchComplaints(page);
        }
    };

    const clearFilters = () => {
        setSearch("");
        setStatusFilter("");
        setCategoryFilter("");
        setDateFilter("");
    };

    const statuses = useMemo(() => {
        return [...new Set(complaints.map((c) => c.status).filter(Boolean))];
    }, [complaints]);

    const categories = useMemo(() => {
        return [...new Set(complaints.map((c) => c.category).filter(Boolean))];
    }, [complaints]);

    const hasFilters = search || statusFilter || categoryFilter || dateFilter;
    const displayComplaints = hasFilters ? filteredComplaints : complaints;

    return (
        <div className="flex min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Admin Panel"
            />

            <main className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold mb-6">
                        Complaint Management
                    </h1>

                    {/* Search & Filter Card */}
                    <div className="bg-[#0f142e] rounded-lg border border-white/10 p-4 mb-6">
                        <div className="flex flex-wrap gap-3">
                            <input
                                type="text"
                                placeholder="Search by title or description..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="flex-1 min-w-[200px] px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400"
                            />

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white min-w-[120px]"
                            >
                                <option value="">All Status</option>
                                {statuses.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={categoryFilter}
                                onChange={(e) =>
                                    setCategoryFilter(e.target.value)
                                }
                                className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white min-w-[120px]"
                            >
                                <option value="">All Categories</option>
                                {categories.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white min-w-[120px]"
                            >
                                <option value="">All Time</option>
                                <option value="today">Today</option>
                                <option value="week">Last 7 Days</option>
                                <option value="month">Last 30 Days</option>
                            </select>

                            {hasFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
                                >
                                    Clear All
                                </button>
                            )}
                        </div>

                        {hasFilters && !loading && (
                            <p className="text-sm text-gray-400 mt-2">
                                Found {filteredComplaints.length} of{" "}
                                {complaints.length} complaints
                            </p>
                        )}
                    </div>

                    {/* Loading */}
                    {loading && complaints.length === 0 && (
                        <p className="text-gray-400 text-center">
                            Loading complaints...
                        </p>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="text-center">
                            <p className="text-red-400">Error: {error}</p>
                            <button
                                onClick={() => fetchComplaints(currentPage)}
                                className="mt-4 px-4 py-2 bg-blue-600 rounded-lg"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* No Results */}
                    {!loading && !error && displayComplaints.length === 0 && (
                        <div className="text-center py-8">
                            <p className="text-gray-400">No complaints found</p>
                            {hasFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="mt-2 px-4 py-2 bg-blue-600 rounded-lg"
                                >
                                    Clear Filters
                                </button>
                            )}
                        </div>
                    )}

                    {/* Table */}
                    {!error && displayComplaints.length > 0 && (
                        <div className="bg-[#0f142e] rounded-lg border border-white/10 p-4">
                            <ComplaintTable
                                complaints={displayComplaints}
                                onStatusChange={handleStatusChange}
                                onComplaintClick={handleComplaintClick}
                                disabled={putLoading}
                            />
                        </div>
                    )}

                    {/* Pagination */}
                    {!hasFilters && totalPages > 1 && (
                        <div className="mt-6 flex justify-between items-center">
                            <button
                                onClick={() =>
                                    handlePageChange(currentPage - 1)
                                }
                                disabled={currentPage === 1 || loading}
                                className="px-4 py-2 bg-gray-800 rounded-lg disabled:opacity-50"
                            >
                                Previous
                            </button>

                            <span className="text-gray-300">
                                Page {currentPage} of {totalPages} (
                                {totalItems} complaints)
                            </span>

                            <button
                                onClick={() =>
                                    handlePageChange(currentPage + 1)
                                }
                                disabled={
                                    currentPage === totalPages || loading
                                }
                                className="px-4 py-2 bg-gray-800 rounded-lg disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    )}

                    {/* Error handled by React Hot Toast */}
                </div>
            </main>
        </div>
    );
}
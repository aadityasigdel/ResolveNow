import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/ui/Sidebar.jsx";
import SIDEBAR_MENU from "../../constants/AdminMenu";
import ComplaintTable from "../../features/admin/components/AdminLayout/Complaint/ComplaintTable.jsx";
import usePutData from "../../hooks/PutData.js";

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
                const queryParams = new URLSearchParams({
                    page: page,
                    limit: 7,
                });

                if (search) queryParams.append("search", search);
                if (statusFilter) queryParams.append("status", statusFilter);
                if (categoryFilter)
                    queryParams.append("category", categoryFilter);
                if (dateFilter) queryParams.append("date", dateFilter);

                const res = await fetch(
                    `${import.meta.env.VITE_API_BASE_URL}/admin/complaints?${queryParams.toString()}`,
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
                    setComplaints(data.complaints || data.data || []);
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
        [token, search, statusFilter, categoryFilter, dateFilter],
    );

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchComplaints(1);
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [search, statusFilter, categoryFilter, dateFilter, fetchComplaints]);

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
        setCurrentPage(1);
    };

    const statuses = ["Noticed", "Resolved", "Declined", "Pending"];
    const categories = [
        "Utility",
        "Infrastructure",
        "Sanitation",
        "Safety",
        "Other",
    ];

    const hasFilters = search || statusFilter || categoryFilter || dateFilter;
    const displayComplaints = complaints;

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
                                onChange={(e) =>
                                    setStatusFilter(e.target.value)
                                }
                                className="px-4 py-2 rounded-lg bg-[#1a2036] border border-white/10 text-white min-w-[120px]"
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
                                className="px-4 py-2 rounded-lg bg-[#1a2036] border border-white/10 text-white min-w-[120px]"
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
                                className="px-4 py-2 rounded-lg bg-[#1a2036] border border-white/10 text-white min-w-[120px]"
                            >
                                <option value="">All Time</option>
                                <option value="today">Today</option>
                                <option value="week">Past Week</option>
                                <option value="month">Past Month</option>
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
                                Found {totalItems} total complaints matching
                                filters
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
                                onComplaintClick={handleComplaintClick}
                                disabled={putLoading}
                            />
                        </div>
                    )}

                    {/* Pagination */}
                    {totalItems > 0 && (
                        <div className="mt-8 flex flex-col items-center gap-4">
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1 || loading}
                                    className="flex items-center gap-1 px-4 py-2 bg-gray-800/60 border border-white/5 rounded-lg text-sm font-medium hover:bg-gray-700/80 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    Previous
                                </button>

                                <div className="flex items-center gap-1">
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                        <button
                                            key={p}
                                            onClick={() => handlePageChange(p)}
                                            className={`w-9 h-9 rounded-lg text-sm font-semibold transition-all border ${
                                                p === currentPage
                                                    ? "bg-indigo-500/30 border-indigo-500/50 text-white shadow-lg"
                                                    : "bg-gray-800/40 border-gray-700/50 text-gray-300 hover:bg-indigo-500/20 hover:border-indigo-400/40"
                                            }`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage >= totalPages || loading}
                                    className="flex items-center gap-1 px-4 py-2 bg-gray-800/60 border border-white/5 rounded-lg text-sm font-medium hover:bg-gray-700/80 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    Next
                                </button>
                            </div>
                            <p className="text-xs text-gray-500">
                                Page {currentPage} of {totalPages} ({totalItems} complaints)
                            </p>
                        </div>
                    )}

                    {/* Error handled by React Hot Toast */}
                </div>
            </main>
        </div>
    );
}

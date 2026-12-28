import { useCallback, useEffect, useId, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../../shared/ui/Sidebar.jsx";
import Button from "../../../shared/ui/Button.jsx";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import ComplaintTable from "../ui/AdminLayout/Complaint/ComplaintTable.jsx";
import useDynamicFetchData from "../../../hooks/DynamicFetchData.js";

const PAGE_SIZE = 7;
const SEARCH_DEBOUNCE_MS = 300;
const STATUSES = ["Noticed", "Resolved", "Declined", "Pending"];
const CATEGORIES = ["Utility", "Infrastructure", "Sanitation", "Safety", "Other"];
const DATE_OPTIONS = [
    { value: "", label: "All Time" },
    { value: "today", label: "Today" },
    { value: "week", label: "Past Week" },
    { value: "month", label: "Past Month" },
];

export default function ComplaintManagement() {
    const token = useSelector((state) => state.auth.token);
    const navigate = useNavigate();
    const uid = useId();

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

    const {
        fetchData: fetchComplaints,
        result: complaintsData,
        responseError: fetchError,
    } = useDynamicFetchData();

    const buildAndFetchComplaints = useCallback(
        (page = 1) => {
            const queryParams = new URLSearchParams({ page, limit: PAGE_SIZE });

            if (search) queryParams.append("search", search);
            if (statusFilter) queryParams.append("status", statusFilter);
            if (categoryFilter) queryParams.append("category", categoryFilter);
            if (dateFilter) queryParams.append("date", dateFilter);

            fetchComplaints({
                url: `${import.meta.env.VITE_API_BASE_URL}/admin/complaints?${queryParams.toString()}`,
                token,
            });
        },
        [token, search, statusFilter, categoryFilter, dateFilter, fetchComplaints],
    );

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            buildAndFetchComplaints(page);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => buildAndFetchComplaints(1), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [buildAndFetchComplaints]);

    useEffect(() => {
        if (complaintsData?.success) {
            setComplaints(complaintsData.complaints || complaintsData.data || []);
            const pagination = complaintsData.pagination || {};
            setCurrentPage(pagination.currentPage || 1);
            setTotalPages(pagination.totalPages || 1);
            setTotalItems(pagination.totalItems || 0);
            setError(null);
            setLoading(false);
        } else if (complaintsData && !complaintsData.success) {
            const message = complaintsData.message || "Failed to fetch complaints";
            setError(message);
            toast.error(message);
            setLoading(false);
        }
    }, [complaintsData]);

    useEffect(() => {
        if (fetchError) {
            setError(fetchError);
            toast.error(fetchError);
            setLoading(false);
        }
    }, [fetchError]);

    const clearFilters = () => {
        setSearch("");
        setStatusFilter("");
        setCategoryFilter("");
        setDateFilter("");
        setCurrentPage(1);
    };

    const hasFilters = Boolean(search || statusFilter || categoryFilter || dateFilter);

    return (
        <div data-theme="dark" className="dashboard-shell">
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Admin Panel"
            />

            <main className="dashboard-main">
                <div className="dashboard-container">
                    <h1 className="page-title">Complaint Management</h1>

                    <section className="panel panel-body" aria-label="Filters">
                        <div className="toolbar">
                            <label htmlFor={`${uid}-search`} className="sr-only">
                                Search complaints
                            </label>
                            <input
                                id={`${uid}-search`}
                                type="search"
                                placeholder="Search by title or description..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="form-control flex-1 min-w-48"
                            />

                            <label htmlFor={`${uid}-status`} className="sr-only">
                                Status
                            </label>
                            <select
                                id={`${uid}-status`}
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="form-control w-auto min-w-32"
                            >
                                <option value="">All Status</option>
                                {STATUSES.map((status) => (
                                    <option key={status} value={status}>
                                        {status}
                                    </option>
                                ))}
                            </select>

                            <label htmlFor={`${uid}-category`} className="sr-only">
                                Category
                            </label>
                            <select
                                id={`${uid}-category`}
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className="form-control w-auto min-w-32"
                            >
                                <option value="">All Categories</option>
                                {CATEGORIES.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>

                            <label htmlFor={`${uid}-date`} className="sr-only">
                                Date range
                            </label>
                            <select
                                id={`${uid}-date`}
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className="form-control w-auto min-w-32"
                            >
                                {DATE_OPTIONS.map(({ value, label }) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>

                            {hasFilters && (
                                <Button variant="danger" onClick={clearFilters}>
                                    Clear All
                                </Button>
                            )}
                        </div>

                        {hasFilters && !loading && (
                            <p className="mt-2 text-sm text-secondary">
                                Found {totalItems} total complaints matching filters
                            </p>
                        )}
                    </section>

                    {loading && complaints.length === 0 && (
                        <p className="empty-state" role="status">
                            Loading complaints...
                        </p>
                    )}

                    {error && (
                        <div className="text-center" role="alert">
                            <p className="text-status-danger-text">Error: {error}</p>
                            <Button className="mt-4" onClick={() => buildAndFetchComplaints(currentPage)}>
                                Try Again
                            </Button>
                        </div>
                    )}

                    {!loading && !error && complaints.length === 0 && (
                        <div className="empty-state">
                            <p>No complaints found</p>
                            {hasFilters && (
                                <Button className="mt-2" onClick={clearFilters}>
                                    Clear Filters
                                </Button>
                            )}
                        </div>
                    )}

                    {!error && complaints.length > 0 && (
                        <ComplaintTable
                            complaints={complaints}
                            onComplaintClick={(complaintId) => navigate(`/admin/complaint/${complaintId}`)}
                        />
                    )}

                    {totalItems > 0 && (
                        <nav className="flex flex-col items-center gap-4" aria-label="Complaint pages">
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1 || loading}
                                >
                                    Previous
                                </Button>

                                <div className="flex items-center gap-1">
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                                        <button
                                            key={p}
                                            type="button"
                                            onClick={() => handlePageChange(p)}
                                            aria-current={p === currentPage ? "page" : undefined}
                                            className={`pager-page ${p === currentPage ? "pager-page--active" : ""}`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>

                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage >= totalPages || loading}
                                >
                                    Next
                                </Button>
                            </div>
                            <p className="meta-text">
                                Page {currentPage} of {totalPages} ({totalItems} complaints)
                            </p>
                        </nav>
                    )}
                </div>
            </main>
        </div>
    );
}

import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import useDynamicFetchData from "../../../hooks/DynamicFetchData.js";
import usePutData from "../../../hooks/PutData.js";
import Sidebar from "../../../shared/ui/Sidebar.jsx";
import Button from "../../../shared/ui/Button.jsx";
import UserTable from "../ui/AdminLayout/User/UserTable.jsx";

const PAGE_SIZE = 7;
const SEARCH_DEBOUNCE_MS = 300;

export default function UserManagement() {
    const token = useSelector((state) => state.auth.token);
    const currentUser = useSelector((state) => state.auth.user);

    const [users, setUsers] = useState([]);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");

    const { putData, loading: saving } = usePutData();
    const { fetchData: fetchUsers, result: usersData, loading, responseError } = useDynamicFetchData();

    const loadUsers = (pageToLoad = 1) => {
        const queryParams = new URLSearchParams({
            page: pageToLoad,
            limit: PAGE_SIZE,
        });

        if (search) queryParams.append("search", search);
        if (roleFilter) queryParams.append("role", roleFilter);

        fetchUsers({
            url: `${import.meta.env.VITE_API_BASE_URL}/admin/user?${queryParams.toString()}`,
            token: token,
        });
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            loadUsers(1);
        }, SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timeoutId);
    }, [search, roleFilter, fetchUsers, token]);

    useEffect(() => {
        if (usersData?.success) {
            setUsers(usersData.users || []);
            const pagination = usersData.pagination || {};
            setCurrentPage(pagination.currentPage || 1);
            setTotalPages(pagination.totalPages || 1);
            setTotalItems(pagination.totalItems || 0);
            setError(null);
        } else if (usersData && !usersData.success) {
            setError(usersData.message || "Failed to load users");
        }
    }, [usersData]);

    useEffect(() => {
        if (responseError) {
            setError(responseError);
        }
    }, [responseError]);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            loadUsers(page);
        }
    };

    const handleRoleChange = async (id, newRole) => {
        const response = await putData(
            `${import.meta.env.VITE_API_BASE_URL}/admin/${id}/role`,
            { role: newRole },
            token,
        );

        if (response?.success) {
            toast.success("User role updated successfully");
        } else {
            toast.error(response?.message || response?.error || "Failed to update user role");
            return;
        }

        loadUsers(currentPage);
    };

    const handleToggleBlock = async (id, shouldBlock) => {
        const response = await putData(
            `${import.meta.env.VITE_API_BASE_URL}/admin/user/${id}/block`,
            { isBlocked: shouldBlock },
            token,
        );

        if (response?.success) {
            toast.success(shouldBlock ? "User blocked successfully" : "User unblocked successfully");
        } else {
            toast.error(response?.message || response?.error || "Failed to update block status");
            return;
        }

        loadUsers(currentPage);
    };

    const clearFilters = () => {
        setSearch("");
        setRoleFilter("");
        setCurrentPage(1);
    };

    const roles = ["user", "organization", "admin"];

    const hasFilters = search || roleFilter;
    const displayUsers = users;

    return (
        <div data-theme="dark" className="dashboard-shell">
            <Sidebar menuItems={SIDEBAR_MENU} headerText="Admin Panel" />

            <main className="dashboard-main">
                <div className="dashboard-container">
                    <h1 className="page-title">User Management</h1>

                    <section className="panel panel-body" aria-label="Filters">
                        <div className="toolbar">
                            <label htmlFor="user-search" className="sr-only">
                                Search users
                            </label>
                            <input
                                id="user-search"
                                type="search"
                                placeholder="Search by name, email or username..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="form-control flex-1 min-w-48"
                            />

                            <label htmlFor="user-role" className="sr-only">
                                Role
                            </label>
                            <select
                                id="user-role"
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="form-control w-auto min-w-36 capitalize"
                            >
                                <option value="">All Roles</option>
                                {roles.map((r) => (
                                    <option key={r} value={r}>
                                        {r}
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
                                Found {totalItems} total users matching filters
                            </p>
                        )}
                    </section>

                    {loading && users.length === 0 && (
                        <p className="empty-state" role="status">
                            Loading users...
                        </p>
                    )}

                    {error && (
                        <div className="text-center" role="alert">
                            <p className="text-status-danger-text">Error: {error}</p>
                            <Button className="mt-4" onClick={() => loadUsers(1)}>
                                Try Again
                            </Button>
                        </div>
                    )}

                    {!loading && !error && displayUsers.length === 0 && (
                        <div className="empty-state">
                            <p>No users found</p>
                            {hasFilters && (
                                <Button className="mt-2" onClick={clearFilters}>
                                    Clear Filters
                                </Button>
                            )}
                        </div>
                    )}

                    {!error && displayUsers.length > 0 && (
                        <div className="panel overflow-x-auto">
                            <UserTable
                                users={displayUsers}
                                onSwitch={handleRoleChange}
                                onToggleBlock={handleToggleBlock}
                                currentUserId={currentUser?.user_id}
                                disabled={saving}
                            />
                        </div>
                    )}

                    {totalItems > 0 && (
                        <nav className="flex flex-col items-center gap-4" aria-label="User pages">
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
                                Page {currentPage} of {totalPages} ({totalItems} users)
                            </p>
                        </nav>
                    )}
                </div>
            </main>
        </div>
    );
}
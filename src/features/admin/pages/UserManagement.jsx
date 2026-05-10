import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import useDynamicFetchData from "../../../hooks/DynamicFetchData.js";
import usePutData from "../../../hooks/PutData.js";
import Sidebar from "../../../shared/ui/Sidebar.jsx";
import UserTable from "../ui/AdminLayout/User/UserTable.jsx";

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
            limit: 7,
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
        }, 300);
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
        <div className="flex min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <Sidebar menuItems={SIDEBAR_MENU} headerText="Admin Panel" />

            <main className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold mb-6">
                        User Management
                    </h1>

                    <div className="bg-[#0f142e] rounded-lg border border-white/10 p-4 mb-6">
                        <div className="flex flex-wrap gap-3">
                            <input
                                type="text"
                                placeholder="Search by name, email or username..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="flex-1 min-w-[200px] px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400"
                            />

                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="px-4 py-2 rounded-lg bg-[#1a2036] border border-white/10 text-white min-w-[150px]"
                            >
                                <option value="">All Roles</option>
                                {roles.map((r) => (
                                    <option key={r} value={r}>
                                        {r}
                                    </option>
                                ))}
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
                                Found {totalItems} total users matching filters
                            </p>
                        )}
                    </div>

                
                    {loading && users.length === 0 && (
                        <p className="text-gray-400 text-center">
                            Loading users...
                        </p>
                    )}

                    {error && (
                        <div className="text-center">
                            <p className="text-red-400">Error: {error}</p>
                            <button
                                onClick={() => {
                                    const queryParams = new URLSearchParams({
                                        page: 1,
                                        limit: 8,
                                    });
                                    if (search) queryParams.append("search", search);
                                    if (roleFilter) queryParams.append("role", roleFilter);
                                    fetchUsers({
                                        url: `${import.meta.env.VITE_API_BASE_URL}/admin/user?${queryParams.toString()}`,
                                        token: token
                                    });
                                }}
                                className="mt-4 px-4 py-2 bg-blue-600 rounded-lg"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                  
                    {!loading && !error && displayUsers.length === 0 && (
                        <div className="text-center py-8">
                            <p className="text-gray-400">No users found</p>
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

                    
                    {!error && displayUsers.length > 0 && (
                        <div className="bg-[#0f142e] rounded-lg border border-white/10 p-4">
                            <div className="overflow-x-auto">
                                <UserTable
                                    users={displayUsers}
                                    onSwitch={handleRoleChange}
                                    onToggleBlock={handleToggleBlock}
                                    currentUserId={currentUser?.user_id}
                                    disabled={saving}
                                />
                            </div>
                        </div>
                    )}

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
                                Page {currentPage} of {totalPages} ({totalItems} users)
                            </p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
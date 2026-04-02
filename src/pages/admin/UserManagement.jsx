import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import Sidebar from "../../components/ui/Sidebar.jsx";
import SIDEBAR_MENU from "../../constants/AdminMenu";
import UserTable from "../../features/admin/components/AdminLayout/User/UserTable";
import usePutData from "../../hooks/PutData.js";

export default function UserManagement() {
    const token = useSelector((state) => state.auth.token);

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");

    const { putData, loading: saving } = usePutData();

    const fetchUsers = async (page = 1) => {
        setLoading(true);
        setError(null);

        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_BASE_URL}/admin/user?page=${page}&limit=10`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                },
            );

            const data = await res.json();

            if (data.success) {
                setUsers(data.users || []);
                const pagination = data.pagination || {};
                setCurrentPage(pagination.currentPage || 1);
                setTotalPages(pagination.totalPages || 1);
                setTotalItems(pagination.totalItems || 0);
            } else {
                setError(data.message || "Failed to load users");
            }
        } catch {
            setError("Failed to load users");
        }

        setLoading(false);
    };

    useEffect(() => {
        fetchUsers(1);
    }, []);

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            fetchUsers(page);
        }
    };

    const filteredUsers = useMemo(() => {
        return users.filter((u) => {
            const matchesSearch =
                !search ||
                u.name?.toLowerCase().includes(search.toLowerCase()) ||
                u.email?.toLowerCase().includes(search.toLowerCase()) ||
                u.username?.toLowerCase().includes(search.toLowerCase());

            const matchesRole = !roleFilter || u.role === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, search, roleFilter]);

    const handleRoleChange = async (id, newRole) => {
        await putData(
            `${import.meta.env.VITE_API_BASE_URL}/admin/${id}/role`,
            { role: newRole },
            token,
        );
        fetchUsers();
    };

    const clearFilters = () => {
        setSearch("");
        setRoleFilter("");
    };

    const roles = useMemo(() => {
        return [...new Set(users.map((u) => u.role).filter(Boolean))];
    }, [users]);

    const hasFilters = search || roleFilter;
    const displayUsers = hasFilters ? filteredUsers : users;

    return (
        <div className="flex min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <Sidebar menuItems={SIDEBAR_MENU} headerText="Admin Panel" />

            <main className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold mb-6">
                        User Management
                    </h1>

                    {/* Search & Filter Card */}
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
                                Found {filteredUsers.length} of {users.length} users
                            </p>
                        )}
                    </div>

                    {/* Loading */}
                    {loading && users.length === 0 && (
                        <p className="text-gray-400 text-center">
                            Loading users...
                        </p>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="text-center">
                            <p className="text-red-400">Error: {error}</p>
                            <button
                                onClick={fetchUsers}
                                className="mt-4 px-4 py-2 bg-blue-600 rounded-lg"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* No Results */}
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

                    {/* Table Wrapper */}
                    {!error && displayUsers.length > 0 && (
                        <div className="bg-[#0f142e] rounded-lg border border-white/10 p-4">
                            <div className="overflow-x-auto">
                                <UserTable
                                    users={displayUsers}
                                    onSwitch={handleRoleChange}
                                    disabled={saving}
                                />
                            </div>
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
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
                                Page {currentPage} of {totalPages} ({totalItems}{" "}
                                users)
                            </span>

                            <button
                                onClick={() =>
                                    handlePageChange(currentPage + 1)
                                }
                                disabled={currentPage === totalPages || loading}
                                className="px-4 py-2 bg-gray-800 rounded-lg disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import UserTable from "../../components/AdminLayout/User/UserTable";
import SIDEBAR_MENU from "../../components/Data/AdminMenu";
import Sidebar from "../../components/UI/Sidebar";
import usePutData from "../../hooks/PutData.js";

export default function UserManagement() {
    const token = useSelector((state) => state.auth.token);

    const [users, setUsers] = useState([]);
     const [activeMenu, setActiveMenu] = useState("User");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const { putData, loading: putLoading, responseError } = usePutData();

    const fetchUsers = useCallback(
        async (page = 1) => {
            setLoading(true);
            setError(null);

            try {
                const res = await fetch(
                    `http://localhost:3000/admin/user?page=${page}&limit=8`,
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
                    setUsers(data.users || data.data);
                    const pagination = data.pagination || {};
                    setCurrentPage(pagination.currentPage || 1);
                    setTotalPages(pagination.totalPages || 1);
                    setTotalItems(pagination.totalItems || 0);
                } else {
                    setError(data.message || "Failed to fetch users");
                }
            } catch (err) {
                console.error(err);
                setError(err.message || "Server error");
            } finally {
                setLoading(false);
            }
        },
        [token],
    );

    useEffect(() => {
        fetchUsers(1);
    }, [fetchUsers]);

    const handleRoleChange = async (userId, role) => {
        try {
            await putData(
                `http://localhost:3000/admin/${userId}/role`,
                { role },
                token,
            );
            fetchUsers(currentPage);
        } catch (err) {
            console.error("Failed to update role:", err);
        }
    };

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            fetchUsers(page);
        }
    };

    return (
        <div className="flex min-h-screen bg-gray-900 text-white">
            {/* Sidebar */}
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Admin Panel"
            />

            {/* Main Content */}
            <main className="flex-1 p-6 overflow-y-auto">
                <h1 className="text-3xl font-bold mb-6">User Management</h1>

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
                            onClick={() => fetchUsers(currentPage)}
                            className="mt-4 px-4 py-2 bg-blue-600 rounded"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Table */}
                {!error && (
                    <UserTable
                        users={users}
                        onSwitch={handleRoleChange}
                        disabled={putLoading}
                    />
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-6 flex justify-between items-center">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1 || loading}
                            className="px-4 py-2 bg-gray-800 rounded disabled:opacity-50"
                        >
                            Previous
                        </button>

                        <span className="text-gray-300">
                            Page {currentPage} of {totalPages} ({totalItems}{" "}
                            users)
                        </span>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages || loading}
                            className="px-4 py-2 bg-gray-800 rounded disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}

                {responseError && (
                    <p className="text-red-400 mt-4">{responseError}</p>
                )}
            </main>
        </div>
    );
}

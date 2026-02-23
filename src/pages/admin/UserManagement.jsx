import { useEffect, useState } from "react";
import { FiSearch, FiUserCheck, FiX } from "react-icons/fi";
import { useSelector } from "react-redux";
import UserTable from "../../components/AdminLayout/User/UserTable";
import SIDEBAR_MENU from "../../components/Data/AdminMenu";
import Sidebar from "../../components/UI/Sidebar";
import usePutData from "../../hooks/PutData.js";

export default function UserManagement() {
    const token = useSelector((state) => state.auth.token);

    const [users, setUsers] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");

    const { putData, loading: saving } = usePutData();

    const fetchUsers = async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await fetch("http://localhost:3000/admin/user", {
                headers: { Authorization: `Bearer ${token}` },
            });

            const data = await res.json();
            if (data.success) {
                setUsers(data.users);
                setFiltered(data.users);
            } else {
                setError(data.message);
            }
        } catch {
            setError("Failed to load users");
        }

        setLoading(false);
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        let result = users;

        if (search) {
            const s = search.toLowerCase();
            result = result.filter(
                (u) =>
                    u.name?.toLowerCase().includes(s) ||
                    u.email?.toLowerCase().includes(s) ||
                    u.username?.toLowerCase().includes(s),
            );
        }

        if (role) {
            result = result.filter((u) => u.role === role);
        }

        setFiltered(result);
    }, [users, search, role]);

    const handleRoleChange = async (id, newRole) => {
        await putData(
            `http://localhost:3000/admin/${id}/role`,
            { role: newRole },
            token,
        );
        fetchUsers();
    };

    const clearFilters = () => {
        setSearch("");
        setRole("");
    };

    return (
        <div className="flex min-h-screen  bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a]  text-white">
            <Sidebar menuItems={SIDEBAR_MENU} headerText="Admin Panel" />

            <main className="flex-1 p-6">
                <h1 className="text-3xl mb-4">User Management</h1>

                {/* Search */}
                <div className="flex items-center bg-gray-800 p-3 rounded mb-4">
                    <FiSearch className="mr-2 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search..."
                        className="flex-1 bg-transparent outline-none"
                    />
                    {search && (
                        <FiX
                            onClick={() => setSearch("")}
                            className="cursor-pointer"
                        />
                    )}
                </div>

                {/* Role Filter */}
                <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="bg-gray-800 p-2 rounded mb-4"
                >
                    <option value="">All Roles</option>
                    {[...new Set(users.map((u) => u.role).filter(Boolean))].map(
                        (r) => (
                            <option key={r} value={r}>
                                {r}
                            </option>
                        ),
                    )}
                </select>

                {/* Loading */}
                {loading && <p>Loading...</p>}

                {/* Error */}
                {error && (
                    <div>
                        <p className="text-red-400">{error}</p>
                        <button onClick={fetchUsers}>Retry</button>
                    </div>
                )}

                {/* No Results */}
                {!loading && filtered.length === 0 && (
                    <div className="text-center">
                        <FiUserCheck className="w-12 h-12 text-gray-600 mx-auto" />
                        <p>No users found</p>
                        {(search || role) && (
                            <button onClick={clearFilters}>Clear</button>
                        )}
                    </div>
                )}

                {/* Table */}
                {filtered.length > 0 && (
                    <UserTable
                        users={filtered}
                        onSwitch={handleRoleChange}
                        disabled={saving}
                    />
                )}
            </main>
        </div>
    );
}

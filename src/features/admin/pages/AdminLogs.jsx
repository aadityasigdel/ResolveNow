import { useEffect, useState } from "react";
import { FiActivity, FiChevronLeft, FiChevronRight, FiClock, FiInfo, FiSearch, FiUser } from "react-icons/fi";
import { useSelector } from "react-redux";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import useFetchData from "../../../hooks/FetchData";
import Sidebar from "../../../shared/ui/Sidebar";

export default function AdminLogs() {
    const token = useSelector((state) => state.auth.token);
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState("");
    const { fetchData, result, loading } = useFetchData();
    const pageSize = 6;

    useEffect(() => {
        if (token) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/admin/logs?page=${page}&limit=${pageSize}`, token);
        }
    }, [token, page]);

    const logs = result?.logs || [];
    const totalPages = result?.pagination?.totalPages || 1;

    const filteredLogs = logs.filter((log) => 
        (log?.action || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log?.details || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log?.admin_name || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    const getActionColor = (action) => {
        if (action.includes('DELETE')) return 'text-red-400 bg-red-400/10 border-red-500/20';
        if (action.includes('CREATE')) return 'text-emerald-400 bg-emerald-400/10 border-emerald-500/20';
        if (action.includes('UPDATE')) return 'text-amber-400 bg-amber-400/10 border-amber-500/20';
        return 'text-blue-400 bg-blue-400/10 border-blue-500/20';
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-gray-100">
            <div className="flex">
                <Sidebar
                    menuItems={SIDEBAR_MENU}
                    activeMenu="Logs"
                    headerText="Nexus Admin"
                />

                <main className="flex-1 p-6 lg:p-8">
                    <header className="mb-8">
                        <h1 className="text-3xl lg:text-4xl font-bold mb-2">Audit Logs</h1>
                        <p className="text-gray-400 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                            Track all administrative actions across the system
                        </p>
                    </header>

                    <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <div className="relative w-full sm:w-96">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                            <input
                                type="text"
                                placeholder="Search actions, details or admins..."
                                className="w-full bg-[#1B1C4A]/40 border border-gray-700/50 rounded-xl py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all backdrop-blur-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="flex items-center gap-2 bg-[#1B1C4A]/40 backdrop-blur-sm border border-gray-700/50 rounded-xl p-1">
                            <button 
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="p-2 hover:bg-gray-700/30 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <FiChevronLeft />
                            </button>
                            <span className="px-3 text-sm font-medium">Page {page} of {totalPages}</span>
                            <button 
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="p-2 hover:bg-gray-700/30 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            >
                                <FiChevronRight />
                            </button>
                        </div>
                    </div>

                    <div className="bg-[#1B1C4A]/40 backdrop-blur-sm border border-gray-700/50 rounded-2xl overflow-hidden shadow-2xl">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-gray-700/50 bg-gray-800/20">
                                        <th className="px-6 py-4 text-sm font-semibold text-gray-400">Timestamp</th>
                                        <th className="px-6 py-4 text-sm font-semibold text-gray-400">Admin</th>
                                        <th className="px-6 py-4 text-sm font-semibold text-gray-400">Action</th>
                                        <th className="px-6 py-4 text-sm font-semibold text-gray-400">Details</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-700/30">
                                    {loading ? (
                                        [...Array(5)].map((_, i) => (
                                            <tr key={i} className="animate-pulse">
                                                <td colSpan="4" className="px-6 py-6 border-b border-gray-700/30">
                                                    <div className="h-4 bg-gray-700/50 rounded w-full"></div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : filteredLogs.length > 0 ? (
                                        filteredLogs.map((log) => (
                                            <tr key={log.log_id} className="hover:bg-gray-700/10 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2 text-sm text-gray-300">
                                                        <FiClock className="text-indigo-400/70" />
                                                        {formatDate(log.created_at)}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-medium flex items-center gap-2">
                                                            <FiUser className="text-indigo-400/70" />
                                                            {log.admin_name}
                                                        </span>
                                                        <span className="text-xs text-gray-500 ml-6">{log.admin_email}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getActionColor(log.action)}`}>
                                                        <FiActivity className="mr-1" />
                                                        {log.action}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className="text-sm text-gray-300 line-clamp-1 group-hover:line-clamp-none transition-all">
                                                        {log.details}
                                                    </p>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                                                <div className="flex flex-col items-center gap-3">
                                                    <FiInfo className="text-4xl opacity-20" />
                                                    <p>No audit logs found matching your criteria</p>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

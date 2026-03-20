import { useEffect, useMemo, useState } from "react";
import {
    FiBell,
    FiCheckCircle,
    FiChevronLeft,
    FiChevronRight,
    FiClock,
    FiEye,
    FiLayers,
    FiTrendingUp,
    FiXCircle,
} from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/ui/Sidebar";
import SIDEBAR_MENU from "../../constants/OrganizationMenu";
import useFetchData from "../../hooks/FetchData";
import usePatchData from "../../hooks/PatchData";

// ─── Constants ────────────────────────────────────────────────────────────────
const API_URL = import.meta.env.VITE_API_BASE_URL + "";
const NOTIF_PER_PAGE = 3;

const FILTER_OPTIONS = [
    { id: "all", label: "All" },
    { id: "recent", label: "Recent" },
    { id: "unread", label: "Unread" },
];

const STAT_CARDS = (data) => [
    {
        key: "total",
        label: "Total Complaints",
        icon: <FiLayers className="text-indigo-400 text-xl" />,
        value: data.total,
        accent: "from-indigo-500/20 to-indigo-500/5",
    },
    {
        key: "pending",
        label: "Pending",
        icon: <FiClock className="text-yellow-400 text-xl" />,
        value: data.pending,
        accent: "from-yellow-500/20 to-yellow-500/5",
    },
    {
        key: "completed",
        label: "Completed",
        icon: <FiCheckCircle className="text-green-400 text-xl" />,
        value: data.completed,
        accent: "from-green-500/20 to-green-500/5",
    },
    {
        key: "rejected",
        label: "Rejected",
        icon: <FiXCircle className="text-red-400 text-xl" />,
        value: data.rejected,
        accent: "from-red-500/20 to-red-500/5",
    },
    {
        key: "noticed",
        label: "Noticed",
        icon: <FiEye className="text-cyan-400 text-xl" />,
        value: data.noticed,
        accent: "from-cyan-500/20 to-cyan-500/5",
    },
];

// ─── Pagination Bar ───────────────────────────────────────────────────────────
function PaginationBar({ page, totalPages, onChange }) {
    if (totalPages <= 1) return null;
    return (
        <div className="mt-6 flex flex-col items-center gap-2">
            <div className="flex items-center gap-1 flex-wrap justify-center">
                <button
                    onClick={() => onChange(page - 1)}
                    disabled={page === 1}
                    className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm
                        bg-gray-800/40 border border-gray-700/50 text-gray-300
                        hover:bg-indigo-500/20 hover:border-indigo-500/40 hover:text-white
                        disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                    <FiChevronLeft /> Prev
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (p) => (
                        <button
                            key={p}
                            onClick={() => onChange(p)}
                            className={`w-9 h-9 rounded-lg text-sm font-semibold transition-all border
                            ${
                                p === page
                                    ? "bg-indigo-500/30 border-indigo-500/50 text-white shadow-lg"
                                    : "bg-gray-800/40 border-gray-700/50 text-gray-300 hover:bg-indigo-500/20 hover:border-indigo-400/40 hover:text-white"
                            }`}
                        >
                            {p}
                        </button>
                    ),
                )}

                <button
                    onClick={() => onChange(page + 1)}
                    disabled={page === totalPages}
                    className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm
                        bg-gray-800/40 border border-gray-700/50 text-gray-300
                        hover:bg-indigo-500/20 hover:border-indigo-500/40 hover:text-white
                        disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                    Next <FiChevronRight />
                </button>
            </div>
            <p className="text-xs text-gray-500">
                Page {page} of {totalPages}
            </p>
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function OrganizationDashboard() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const {
        fetchData: fetchStats,
        result: statsResult,
        responseError: statsError,
        loading: statsLoading,
    } = useFetchData();
    const { fetchData: fetchNotifications, result: notifResult } =
        useFetchData();
    const { patchData } = usePatchData();

    // ── Fetch on mount ────────────────────────────────────────────────────────
    useEffect(() => {
        if (!token) return;
        fetchNotifications(`${API_URL}/api/notification/list`, token);
        fetchStats(`${API_URL}/org/dashboard/stats`, token);
    }, [token]);

    // ── Notification state ────────────────────────────────────────────────────
    const [notifications, setNotifications] = useState([]);
    const [activeMenu, setActiveMenu] = useState("Dashboard");
    const [activeFilter, setActiveFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [notifPage, setNotifPage] = useState(1);

    useEffect(() => {
        if (notifResult?.data) {
            setNotifications(
                notifResult.data.map((n) => ({
                    id: n.notification_id,
                    title: n.type.replace(/_/g, " ").toUpperCase(),
                    description: n.message,
                    date: new Date(n.created_at).toISOString().split("T")[0],
                    read: n.is_read,
                })),
            );
        }
    }, [notifResult]);

    // ── Derived data ──────────────────────────────────────────────────────────
    const unreadCount = notifications.filter((n) => !n.read).length;

    const filteredNotifications = useMemo(() => {
        return notifications.filter((n) => {
            const matchesSearch =
                !searchQuery ||
                n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                n.description.toLowerCase().includes(searchQuery.toLowerCase());

            if (activeFilter === "unread") return matchesSearch && !n.read;
            if (activeFilter === "recent") {
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                return matchesSearch && new Date(n.date) > sevenDaysAgo;
            }
            return matchesSearch;
        });
    }, [notifications, activeFilter, searchQuery]);

    useEffect(() => {
        setNotifPage(1);
    }, [activeFilter, searchQuery]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredNotifications.length / NOTIF_PER_PAGE),
    );
    const pagedNotifs = filteredNotifications.slice(
        (notifPage - 1) * NOTIF_PER_PAGE,
        notifPage * NOTIF_PER_PAGE,
    );

    // ── Actions ───────────────────────────────────────────────────────────────
    const markAsRead = async (id) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
        );
        try {
            await patchData(
                `${API_URL}/api/notification/${id}/read`,
                {},
                token,
            );
        } catch (err) {
            console.error(err);
        }
    };

    const markAllRead = async () => {
        const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        await Promise.allSettled(
            unreadIds.map((id) =>
                patchData(`${API_URL}/api/notification/${id}/read`, {}, token),
            ),
        );
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-gray-100">
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Organization"
            />

            <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    {/* ── HEADER ─────────────────────────────────────────── */}
                    <header className="mb-8">
                        <h1 className="text-3xl lg:text-4xl font-bold">
                            Complaint Dashboard
                        </h1>
                        <p className="text-sm text-gray-400 mt-2 flex items-center gap-2">
                            <span className="w-1 h-1 bg-indigo-500 rounded-full" />
                            Manage and monitor complaints in real-time
                        </p>
                    </header>

                    {/* ── STATS ──────────────────────────────────────────── */}
                    <section className="mb-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-indigo-500/10 rounded-lg">
                                <FiTrendingUp className="text-indigo-400 text-xl" />
                            </div>
                            <h2 className="text-xl font-semibold">
                                Organization Metrics
                            </h2>
                            <div className="flex-1 h-px bg-gradient-to-r from-gray-700 to-transparent ml-4" />
                        </div>

                        {statsLoading ? (
                            <div className="flex items-center gap-2 text-gray-400">
                                <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                                Loading organization metrics...
                            </div>
                        ) : statsError ? (
                            <p className="text-red-400">{statsError}</p>
                        ) : statsResult?.success && statsResult?.data ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                                {STAT_CARDS(statsResult.data).map((stat) => (
                                    <div
                                        key={stat.key}
                                        className="relative p-6 rounded-2xl bg-[#1B1C4A]/40 backdrop-blur-sm border border-gray-700/50 hover:border-indigo-500/40 transition-all overflow-hidden"
                                    >
                                        <div
                                            className={`absolute inset-0 bg-gradient-to-br ${stat.accent} opacity-20`}
                                        />
                                        <div className="relative flex justify-between items-start">
                                            <div>
                                                <p className="text-sm text-gray-400 mb-2">
                                                    {stat.label}
                                                </p>
                                                <p className="text-3xl font-bold text-white">
                                                    {stat.value}
                                                </p>
                                            </div>
                                            <div className="p-3 rounded-xl bg-gray-800/40 border border-gray-700/50">
                                                {stat.icon}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-400">No stats available</p>
                        )}
                    </section>

                    {/* ── FILTERS ────────────────────────────────────────── */}
                    <section className="mb-8 p-6 rounded-2xl bg-[#1B1C4A]/40 backdrop-blur-sm border border-gray-700/50">
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                            {/* Filter buttons */}
                            <div className="flex flex-wrap gap-2">
                                {FILTER_OPTIONS.map((f) => (
                                    <button
                                        key={f.id}
                                        onClick={() => setActiveFilter(f.id)}
                                        className={`px-4 py-2 rounded-lg text-sm transition
                                            ${
                                                activeFilter === f.id
                                                    ? "bg-indigo-500/20 border border-indigo-500/40"
                                                    : "bg-gray-800/40 border border-gray-700/50 hover:border-indigo-400/40"
                                            }`}
                                    >
                                        {f.label}
                                    </button>
                                ))}
                            </div>

                            {/* Search */}
                            <input
                                type="text"
                                placeholder="Search notifications..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="flex-1 px-4 py-2 bg-gray-800/40 border border-gray-700/50 rounded-lg
                                    focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />

                            {/* Mark all read */}
                            <button
                                onClick={markAllRead}
                                disabled={unreadCount === 0}
                                className={`px-4 py-2 rounded-lg whitespace-nowrap
                                    ${
                                        unreadCount === 0
                                            ? "bg-gray-700/40 cursor-not-allowed"
                                            : "bg-indigo-600 hover:bg-indigo-700"
                                    }`}
                            >
                                Mark all read
                            </button>
                        </div>
                    </section>

                    {/* ── NOTIFICATIONS LIST ─────────────────────────────── */}
                    <section className="p-6 rounded-2xl bg-[#1B1C4A]/40 backdrop-blur-sm border border-gray-700/50">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold">
                                Recent Notifications
                            </h3>
                            <span className="text-sm text-gray-400">
                                {filteredNotifications.length} result
                                {filteredNotifications.length !== 1 ? "s" : ""}
                            </span>
                        </div>

                        {filteredNotifications.length === 0 ? (
                            <div className="py-12 text-center">
                                <FiBell className="text-gray-600 text-4xl mx-auto mb-3" />
                                <p className="text-gray-500">
                                    No notifications found
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {pagedNotifs.map((n) => (
                                    <div
                                        key={`notif-${n.id}`}
                                        className={`p-5 rounded-xl border transition-all
                                            ${
                                                n.read
                                                    ? "bg-gray-800/30 border-gray-700/40"
                                                    : "bg-indigo-500/10 border-indigo-500/40"
                                            }`}
                                    >
                                        <div className="flex justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-sm">
                                                    {n.title}
                                                </h4>
                                                <p className="text-gray-400 text-sm mt-0.5">
                                                    {n.description}
                                                </p>
                                            </div>
                                            <div className="flex flex-col items-end gap-2 shrink-0">
                                                <span className="text-xs text-gray-500">
                                                    {n.date}
                                                </span>
                                                <div className="flex gap-2">
                                                    {!n.read && (
                                                        <button
                                                            onClick={() =>
                                                                markAsRead(n.id)
                                                            }
                                                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 rounded text-xs transition-colors"
                                                        >
                                                            Mark read
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <PaginationBar
                            page={notifPage}
                            totalPages={totalPages}
                            onChange={setNotifPage}
                        />
                    </section>
                </div>
            </main>
        </div>
    );
}

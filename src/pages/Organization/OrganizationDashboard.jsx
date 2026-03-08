import { useMemo, useState } from "react";
import { FiBell, FiTrendingUp } from "react-icons/fi";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
    FiLayers,
    FiClock,
    FiCheckCircle,
    FiXCircle,
    FiEye,
} from "react-icons/fi";

import { logout } from "../../Store/AuthSlice";
import SIDEBAR_MENU from "../../constants/OrganizationMenu";
import Sidebar from "../../components/ui/Sidebar";
import useFetchData from "../../hooks/FetchData";
import { useSelector } from "react-redux";
import { useEffect } from "react";

const initialComplaints = [
    {
        id: 1,
        title: "Complaint Noticed!",
        description: "Water Pump Problem has been noticed.",
        date: "2025-12-12",
        read: false,
        priority: "high",
    },
    {
        id: 2,
        title: "Complaint Noticed!",
        description: "Electricity Issue in Sector 5.",
        date: "2025-12-13",
        read: false,
        priority: "medium",
    },
];

const FILTER_OPTIONS = [
    { id: "all", label: "All" },
    { id: "recent", label: "Recent" },
    { id: "urgent", label: "Urgent" },
    { id: "unread", label: "Unread" },
];

export default function OrganizationDashboard() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);
    const { fetchData, result, responseError, loading } = useFetchData();

       useEffect(() => {
        //for notification
            if (token) {
                fetchData(`${API_URL}/api/notification/list`, token);
            }
        }, [token]);

    useEffect(() => {
        if (token) {
            fetchData("http://localhost:3000/org/dashboard/stats", token);
        }
    }, [token]);

    const [notifications, setNotifications] = useState(initialComplaints);
    const [activeMenu, setActiveMenu] = useState("Dashboard");
    const [activeFilter, setActiveFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    const unreadCount = notifications.filter((n) => !n.read).length;

    const filteredNotifications = useMemo(() => {
        return notifications.filter((notification) => {
            const matchesSearch =
                searchQuery === "" ||
                notification.title
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                notification.description
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase());

            if (activeFilter === "unread")
                return matchesSearch && !notification.read;

            if (activeFilter === "urgent")
                return matchesSearch && notification.priority === "high";

            if (activeFilter === "recent") {
                const notificationDate = new Date(notification.date);
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                return matchesSearch && notificationDate > sevenDaysAgo;
            }

            return matchesSearch;
        });
    }, [notifications, activeFilter, searchQuery]);

    const markAsRead = (id) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
        );
    };

    const markAllRead = () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    };

    const deleteNotification = (id) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    };

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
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
                    {/* HEADER */}
                    <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-bold">
                                Complaint Dashboard
                            </h1>
                            <p className="text-sm text-gray-400 mt-2 flex items-center gap-2">
                                <span className="w-1 h-1 bg-indigo-500 rounded-full"></span>
                                Manage and monitor complaints in real-time
                            </p>
                        </div>
                    </header>

                    {/* STATS SECTION */}
                    <section className="mb-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-indigo-500/10 rounded-lg">
                                <FiTrendingUp className="text-indigo-400 text-xl" />
                            </div>
                            <h2 className="text-xl font-semibold">
                                Organization Metrics
                            </h2>
                            <div className="flex-1 h-px bg-gradient-to-r from-gray-700 to-transparent ml-4"></div>
                        </div>

                        {loading ? (
                            <div className="flex items-center gap-2 text-gray-400">
                                <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                                Loading organization metrics...
                            </div>
                        ) : responseError ? (
                            <p className="text-red-400">{responseError}</p>
                        ) : result?.success && result?.data ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                                {[
                                    {
                                        key: "total",
                                        label: "Total Complaints",
                                        icon: (
                                            <FiLayers className="text-indigo-400 text-xl" />
                                        ),
                                        value: result.data.total,
                                        accent: "from-indigo-500/20 to-indigo-500/5",
                                    },
                                    {
                                        key: "pending",
                                        label: "Pending",
                                        icon: (
                                            <FiClock className="text-yellow-400 text-xl" />
                                        ),
                                        value: result.data.pending,
                                        accent: "from-yellow-500/20 to-yellow-500/5",
                                    },
                                    {
                                        key: "completed",
                                        label: "Completed",
                                        icon: (
                                            <FiCheckCircle className="text-green-400 text-xl" />
                                        ),
                                        value: result.data.completed,
                                        accent: "from-green-500/20 to-green-500/5",
                                    },
                                    {
                                        key: "rejected",
                                        label: "Rejected",
                                        icon: (
                                            <FiXCircle className="text-red-400 text-xl" />
                                        ),
                                        value: result.data.rejected,
                                        accent: "from-red-500/20 to-red-500/5",
                                    },
                                    {
                                        key: "noticed",
                                        label: "Noticed",
                                        icon: (
                                            <FiEye className="text-cyan-400 text-xl" />
                                        ),
                                        value: result.data.noticed,
                                        accent: "from-cyan-500/20 to-cyan-500/5",
                                    },
                                ].map((stat) => (
                                    <div
                                        key={stat.key}
                                        className={`relative p-6 rounded-2xl bg-[#1B1C4A]/40 backdrop-blur-sm border border-gray-700/50 hover:border-indigo-500/40 transition-all overflow-hidden`}
                                    >
                                        {/* Gradient Accent */}
                                        <div
                                            className={`absolute inset-0 bg-gradient-to-br ${stat.accent} opacity-20`}
                                        ></div>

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

                    {/* FILTERS */}
                    <section className="mb-8 p-6 rounded-2xl bg-[#1B1C4A]/40 backdrop-blur-sm border border-gray-700/50">
                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                            <div className="flex flex-wrap gap-2">
                                {FILTER_OPTIONS.map((filter) => (
                                    <button
                                        key={filter.id}
                                        onClick={() =>
                                            setActiveFilter(filter.id)
                                        }
                                        className={`px-4 py-2 rounded-lg text-sm transition ${activeFilter === filter.id
                                            ? "bg-indigo-500/20 border border-indigo-500/40"
                                            : "bg-gray-800/40 border border-gray-700/50 hover:border-indigo-400/40"
                                            }`}
                                    >
                                        {filter.label}
                                    </button>
                                ))}
                            </div>

                            <div className="flex-1">
                                <input
                                    type="text"
                                    placeholder="Search notifications..."
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    className="w-full px-4 py-2 bg-gray-800/40 border border-gray-700/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <button
                                onClick={markAllRead}
                                disabled={unreadCount === 0}
                                className={`px-4 py-2 rounded-lg ${unreadCount === 0
                                    ? "bg-gray-700/40 cursor-not-allowed"
                                    : "bg-indigo-600 hover:bg-indigo-700"
                                    }`}
                            >
                                Mark all read
                            </button>
                        </div>
                    </section>

                    {/* RECENT ACTIVITY */}
                    <section className="p-6 rounded-2xl bg-[#1B1C4A]/40 backdrop-blur-sm border border-gray-700/50">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold">
                                Recent Notifications
                            </h3>
                            <span className="text-sm text-gray-400">
                                {filteredNotifications.length} results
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
                                {filteredNotifications.map((notification) => (
                                    <div
                                        key={`notif-${notification.id}`}
                                        className={`p-5 rounded-xl border ${notification.read
                                            ? "bg-gray-800/30 border-gray-700/40"
                                            : "bg-indigo-500/10 border-indigo-500/40"
                                            }`}
                                    >
                                        <div className="flex justify-between gap-4">
                                            <div>
                                                <h4 className="font-semibold">
                                                    {notification.title}
                                                </h4>
                                                <p className="text-gray-400 text-sm">
                                                    {notification.description}
                                                </p>
                                            </div>

                                            <div className="flex flex-col items-end gap-2">
                                                <span className="text-xs text-gray-500">
                                                    {notification.date}
                                                </span>

                                                <div className="flex gap-2">
                                                    {!notification.read && (
                                                        <button
                                                            onClick={() =>
                                                                markAsRead(
                                                                    notification.id,
                                                                )
                                                            }
                                                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 rounded text-xs"
                                                        >
                                                            Mark read
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() =>
                                                            deleteNotification(
                                                                notification.id,
                                                            )
                                                        }
                                                        className="px-3 py-1 bg-gray-700 hover:bg-red-600 rounded text-xs"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}

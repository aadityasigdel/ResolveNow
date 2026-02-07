import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../../Store/AuthSlice";

const NOTIFICATIONS = [
    {
        id: 1,
        title: "Complaint Noticed!",
        description: "Water Pump Problem has been noticed.",
        date: "2025/12/12",
        read: false,
        type: "complaint",
        priority: "high",
    },
    {
        id: 2,
        title: "Complaint Noticed!",
        description: "Electricity Issue in Sector 5.",
        date: "2025/12/13",
        read: false,
        type: "complaint",
        priority: "medium",
    },
];

const SIDEBAR_MENU = [
    { id: 1, name: "Dashboard", icon: "📊" },
    { id: 2, name: "Complaints", icon: "📋" },
    { id: 3, name: "Notifications", icon: "🔔" },
    { id: 4, name: "Settings", icon: "⚙️" },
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
    const [notifications, setNotifications] = useState(NOTIFICATIONS);
    const [activeMenu, setActiveMenu] = useState("Dashboard");
    const [activeFilter, setActiveFilter] = useState("all");
    const [searchQuery, setSearchQuery] = useState("");

    const stats = { total: 156, pending: 42, completed: 89, rejected: 25 };

    const filteredNotifications = notifications.filter((notification) => {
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

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    const markAllRead = () => {
        setNotifications(notifications.map((n) => ({ ...n, read: true })));
    };

    const markAsRead = (id) => {
        setNotifications(
            notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        );
    };

    const deleteNotification = (id) => {
        setNotifications(notifications.filter((n) => n.id !== id));
    };

    const unreadCount = notifications.filter((n) => !n.read).length;

    const statsColors = {
        total: "from-[#6D28D9] to-[#0EA5E9]", // Primary → Secondary
        pending: "from-[#F59E0B] to-[#FBBF24]", // Accent / Alerts
        completed: "from-[#10B981] to-[#34D399]", // Success
        rejected: "from-[#EF4444] to-[#F87171]", // Rejection
    };

    return (
        <div className="flex min-h-screen bg-[#0F172A]">
            {/* Sidebar */}
            <aside className="bg-[#1E1B4B] w-64 p-6 flex flex-col gap-4 sticky top-0 h-screen">
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-[#FFFFFF]">
                        Organization
                    </h2>
                    <p className="text-[#9CA3AF] text-sm">Admin Panel</p>
                </div>

                <div className="flex flex-col gap-2 flex-1">
                    {SIDEBAR_MENU.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveMenu(item.name)}
                            className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ${
                                activeMenu === item.name
                                    ? "bg-gradient-to-r from-[#6D28D9] to-[#0EA5E9] shadow-lg"
                                    : "bg-[#334155] hover:bg-[#0EA5E9]/20"
                            }`}
                        >
                            <span className="text-xl">{item.icon}</span>
                            <span className="text-[#FFFFFF] font-medium">
                                {item.name}
                            </span>
                            {item.name === "Notifications" &&
                                unreadCount > 0 && (
                                    <span className="ml-auto bg-[#F59E0B] text-[#FFFFFF] text-xs px-2 py-1 rounded-full">
                                        {unreadCount}
                                    </span>
                                )}
                        </button>
                    ))}
                </div>

                <button
                    onClick={handleLogout}
                    className="mt-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] hover:opacity-90 p-3 rounded-lg text-[#FFFFFF] font-medium transition-all duration-200 shadow-lg"
                >
                    <span>🚪</span>
                    <span>Logout</span>
                </button>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 text-[#FFFFFF] overflow-y-auto">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold mb-2">
                        Complaint Dashboard
                    </h1>
                    <p className="text-[#9CA3AF]">
                        Manage and monitor all complaints from your organization
                    </p>
                </header>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {Object.entries(stats).map(([key, value], index) => {
                        const labels = {
                            total: "Total Complaints",
                            pending: "Pending Complaints",
                            completed: "Completed Complaints",
                            rejected: "Rejected Complaints",
                        };
                        return (
                            <div
                                key={index}
                                className={`bg-gradient-to-r ${statsColors[key]} p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}
                            >
                                <h3 className="text-lg font-semibold mb-2">
                                    {labels[key]}
                                </h3>
                                <p className="text-4xl font-bold">{value}</p>
                            </div>
                        );
                    })}
                </div>

                {/* Filters & Search */}
                <div className="bg-[#1E1B4B]/50 backdrop-blur-sm p-4 rounded-xl mb-6">
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                        <div className="flex flex-wrap gap-2">
                            {FILTER_OPTIONS.map((filter) => (
                                <button
                                    key={filter.id}
                                    onClick={() => setActiveFilter(filter.id)}
                                    className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                                        activeFilter === filter.id
                                            ? "bg-gradient-to-r from-[#6D28D9] to-[#0EA5E9]"
                                            : "bg-[#334155] hover:bg-[#0EA5E9]/20"
                                    }`}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 flex gap-2">
                            <div className="relative flex-1">
                                <input
                                    type="text"
                                    placeholder="Search notifications..."
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    className="w-full px-4 py-2 pl-10 bg-[#1E1B4B] border border-[#334155] rounded-lg text-[#FFFFFF] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]"
                                />
                                <span className="absolute left-3 top-2.5 text-[#9CA3AF]">
                                    🔍
                                </span>
                            </div>

                            <button
                                onClick={markAllRead}
                                disabled={unreadCount === 0}
                                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                                    unreadCount === 0
                                        ? "bg-[#334155] cursor-not-allowed"
                                        : "bg-gradient-to-r from-[#10B981] to-[#34D399] hover:opacity-90"
                                }`}
                            >
                                Mark all read
                            </button>
                        </div>
                    </div>
                </div>

                {/* Notifications Section */}
                <section className="bg-[#1E1B4B]/30 backdrop-blur-sm p-6 rounded-xl">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold">Notifications</h2>
                        <span className="text-[#9CA3AF]">
                            {filteredNotifications.length} notification
                            {filteredNotifications.length !== 1 ? "s" : ""}
                        </span>
                    </div>

                    {filteredNotifications.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-6xl mb-4">📭</div>
                            <h3 className="text-xl font-semibold mb-2">
                                No notifications found
                            </h3>
                            <p className="text-[#9CA3AF]">
                                Try changing your filters or search query
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {filteredNotifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={`p-5 rounded-xl transition-all duration-300 ${
                                        notification.read
                                            ? "bg-[#1E1B4B]/50 hover:bg-[#1E1B4B]/70"
                                            : "bg-gradient-to-r from-[#6D28D9]/20 to-[#0EA5E9]/20 border-l-4 border-[#6D28D9]"
                                    }`}
                                >
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <span
                                                    className={`px-2 py-1 rounded text-xs font-semibold ${
                                                        notification.priority ===
                                                        "high"
                                                            ? "bg-[#F59E0B]/20 text-[#F59E0B]"
                                                            : "bg-[#0EA5E9]/20 text-[#0EA5E9]"
                                                    }`}
                                                >
                                                    {notification.priority.toUpperCase()}
                                                </span>
                                                {!notification.read && (
                                                    <span className="bg-[#6D28D9] w-2 h-2 rounded-full"></span>
                                                )}
                                            </div>
                                            <h4 className="text-lg font-semibold mb-1">
                                                {notification.title}
                                            </h4>
                                            <p className="text-[#9CA3AF]">
                                                {notification.description}
                                            </p>
                                        </div>

                                        <div className="flex flex-col items-end gap-3">
                                            <span className="text-[#9CA3AF] text-sm">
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
                                                        className="px-3 py-1 bg-[#6D28D9] hover:bg-[#0EA5E9] rounded text-sm transition-colors"
                                                    >
                                                        Mark as read
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() =>
                                                        deleteNotification(
                                                            notification.id,
                                                        )
                                                    }
                                                    className="px-3 py-1 bg-[#334155] hover:bg-[#EF4444] rounded text-sm transition-colors"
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
            </main>
        </div>
    );
}

import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../../Store/AuthSlice";
import Sidebar from "../../components/UI/Sidebar";
import StatsGrid from "../../components/AdminLayout/StatsGrid";
import NotificationsList from "../../components/AdminLayout/NotificationsList";

// Sidebar menu
const SIDEBAR_MENU = [
    { id: 1, path: "/admin/dashboard", icon: "📊", name: "Dashboard" },
    { id: 2, path: "/admin/complaint", icon: "📋", name: "Complaints" },
    { id: 3, path: "/admin/user", icon: "🔔", name: "Users" },
    { id: 4, path: "/admin/setting", icon: "⚙️", name: "Settings" },
];

// Stats data
const STATS_DATA = [
    {
        label: "Monthly Complaints",
        value: 120,
        gradientFrom: "#1E1B4B",
        trend: 12,
    },
    { label: "Monthly Users", value: 80, gradientFrom: "#1E1B4B", trend: 8 },
    {
        label: "Daily Complaints",
        value: 15,
        gradientFrom: "#1E1B4B",
        trend: -3,
    },
    {
        label: "Resolved Issues",
        value: 92,
        gradientFrom: "#6D28D9",
        gradientTo: "#0EA5E9",
        trend: 15,
    },
];

// Notifications data
const NOTIFICATIONS_DATA = [
    {
        id: 1,
        title: "New User Created",
        description: "User 'Aaditya' was added to the system",
        time: "10 min ago",
        type: "user",
        gradientFrom: "#6D28D9",
        gradientTo: "#0EA5E9",
    },
    {
        id: 2,
        title: "Complaint Resolved",
        description: "Issue #4567 has been marked as resolved",
        time: "1 hour ago",
        type: "success",
        gradientFrom: "#10B981",
        gradientTo: "#059669",
    },
    {
        id: 3,
        title: "System Update",
        description: "Scheduled maintenance tonight at 2 AM",
        time: "3 hours ago",
        type: "warning",
        gradientFrom: "#F59E0B",
        gradientTo: "#D97706",
    },
];

export default function AdminDashboard() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [activeMenu, setActiveMenu] = useState("Dashboard");
    const [notifications, setNotifications] = useState(NOTIFICATIONS_DATA);

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    const handleNotificationDismiss = (id) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    };

    const enrichedNotifications = notifications.map((notification) => ({
        ...notification,
        onDismiss: () => handleNotificationDismiss(notification.id),
    }));

    return (
        <div className="min-h-screen bg-[#0F172A] text-[#FFFFFF]">
            <div className="flex flex-col md:flex-row">
                {/* Sidebar */}
                <Sidebar
                    menuItems={SIDEBAR_MENU}
                    activeMenu={activeMenu}
                    onMenuClick={setActiveMenu}
                    onLogout={handleLogout}
                    headerText="Admin Panel"
                />

                {/* Main content */}
                <main className="flex-1 p-4 md:p-6 space-y-6 md:space-y-8">
                    {/* Header */}
                    <header className="mb-4 md:mb-6">
                        <h1 className="text-2xl md:text-3xl font-bold">
                            Dashboard Overview
                        </h1>
                        <p className="text-gray-400 text-sm md:text-base">
                            Welcome back! Here's what's happening today.
                        </p>
                    </header>

                    {/* Stats Grid */}
                    <section>
                        <h2 className="text-xl md:text-2xl font-bold mb-4">
                            Statistics
                        </h2>
                        <StatsGrid
                            stats={STATS_DATA}
                            columns={{ base: 1, md: 2, lg: 3, xl: 4 }}
                        />
                    </section>

                    {/* Conditional Content based on active menu */}
                    <section className="space-y-6">
                        {activeMenu === "Dashboard" && (
                            <>
                                {/* Quick Actions */}
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                                    {[
                                        "Generate Report",
                                        "Add User",
                                        "View Analytics",
                                        "Manage Roles",
                                    ].map((action, idx) => (
                                        <button
                                            key={idx}
                                            className="bg-[#1E1B4B] hover:bg-[#6D28D9]/30 p-3 md:p-4 rounded-lg transition-all duration-200 text-sm md:text-base"
                                        >
                                            {action}
                                        </button>
                                    ))}
                                </div>

                                {/* Notifications */}
                                <NotificationsList
                                    notifications={enrichedNotifications}
                                    title="Recent Activity"
                                    maxItems={3}
                                    showDismiss={true}
                                />
                            </>
                        )}

                        {activeMenu === "Complaints" && (
                            <div className="bg-[#1E1B4B] p-4 md:p-6 rounded-lg">
                                <h2 className="text-xl md:text-2xl font-bold mb-4">
                                    Complaints Management
                                </h2>
                            </div>
                        )}
                    </section>
                </main>
            </div>
        </div>
    );
}

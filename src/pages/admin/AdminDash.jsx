import { useEffect, useMemo, useState } from "react";
import {
    FiAlertCircle,
    FiBell,
    FiCheckCircle,
    FiClock,
    FiTrendingUp,
    FiUsers
} from "react-icons/fi";
import { useSelector } from "react-redux";

import StatsCard from "../../features/admin/components/AdminLayout/AdminDasbhoard/StatsCard";
import NotificationsList from "../../features/admin/components/AdminLayout/NotificationsList";
import SIDEBAR_MENU from "../../constants/AdminMenu";
import Sidebar from "../../components/ui/Sidebar";
import useFetchData from "../../hooks/FetchData";

export default function AdminDashboard() {
    const token = useSelector((state) => state.auth.token);
    const [activeMenu, setActiveMenu] = useState("Dashboard");

    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (token) {
            fetchData(import.meta.env.VITE_API_BASE_URL + "/admin/dashboard", token);
        }
    }, [token]);

    const statsData = useMemo(() => {
        if (!result?.stats) return [];

        const s = result.stats;

        return [
            {
                id: 1,
                label: "Monthly Complaints",
                value: s.monthlyComplaints?.value ?? 0,
                change: s.monthlyComplaints?.change ?? 0,
                trend: s.monthlyComplaints?.trend || [],
                icon: FiAlertCircle,
                color: "from-orange-500 to-red-500",
                bgColor: "bg-orange-500/10",
                borderColor: "border-orange-500/20",
            },
            {
                id: 2,
                label: "Monthly Users",
                value: s.monthlyUsers?.value ?? 0,
                change: s.monthlyUsers?.change ?? 0,
                trend: s.monthlyUsers?.trend || [],
                icon: FiUsers,
                color: "from-blue-500 to-cyan-500",
                bgColor: "bg-blue-500/10",
                borderColor: "border-blue-500/20",
            },
            {
                id: 3,
                label: "Daily Complaints",
                value: s.dailyComplaints?.value ?? 0,
                change: 0,
                trend: s.dailyComplaints?.trend || [],
                icon: FiClock,
                color: "from-purple-500 to-pink-500",
                bgColor: "bg-purple-500/10",
                borderColor: "border-purple-500/20",
            },
            {
                id: 4,
                label: "Resolved Issues",
                value: s.resolvedIssues?.value ?? 0,
                change: 0,
                trend: s.resolvedIssues?.trend || [],
                icon: FiCheckCircle,
                color: "from-green-500 to-emerald-500",
                bgColor: "bg-green-500/10",
                borderColor: "border-green-500/20",
            },
        ];
    }, [result]);
    const notifications = useMemo(
        () => result?.recentNotifications?.slice(0, 5) || [],
        [result],
    );

    // Calculate summary metrics
    const summaryMetrics = useMemo(() => {
        if (!statsData.length) return null;

        const totalComplaints = statsData[0].value + statsData[2].value;
        const avgChange =
            statsData
                .filter((s) => s.change !== 0)
                .reduce((acc, curr) => acc + curr.change, 0) /
            statsData.filter((s) => s.change !== 0).length;

        return { totalComplaints, avgChange };
    }, [statsData]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-gray-100">
            <div className="flex">
                <Sidebar
                    menuItems={SIDEBAR_MENU}
                    activeMenu={activeMenu}
                    onMenuClick={setActiveMenu}
                    headerText="Nexus Admin"
                />

                <main className="flex-1 p-6 lg:p-8">
                    {/* HEADER WITH GLASS EFFECT */}
                    <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-bold ">
                                Dashboard Overview
                            </h1>
                            <p className="text-sm text-gray-400 mt-2 flex items-center gap-2">
                                <span className="w-1 h-1 bg-indigo-500 rounded-full"></span>
                                Monitor system performance in real-time
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Summary Pill */}
                            {summaryMetrics && (
                                <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-gray-800/50 rounded-full border border-gray-700/50">
                                    <div className="flex items-center gap-1">
                                        <span className="text-sm text-gray-400">
                                            Total:
                                        </span>
                                        <span className="font-semibold">
                                            {summaryMetrics.totalComplaints}
                                        </span>
                                    </div>
                                    <div className="w-px h-4 bg-gray-700"></div>
                                    <div className="flex items-center gap-1">
                                        <FiTrendingUp className="text-indigo-400 text-sm" />
                                        <span className="text-sm text-gray-400">
                                            Avg:
                                        </span>
                                        <span
                                            className={`font-semibold ${summaryMetrics.avgChange >= 0 ? "text-green-400" : "text-red-400"}`}
                                        >
                                            {summaryMetrics.avgChange > 0
                                                ? "+"
                                                : ""}
                                            {summaryMetrics.avgChange.toFixed(
                                                1,
                                            )}
                                            %
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </header>

                    {/* STATS GRID */}
                    <section className="mb-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-indigo-500/10 rounded-lg">
                                <FiTrendingUp className="text-indigo-400 text-xl" />
                            </div>
                            <h2 className="text-xl font-semibold">
                                Platform Metrics
                            </h2>
                            <div className="flex-1 h-px bg-gradient-to-r from-gray-700 to-transparent ml-4"></div>
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {[1, 2, 3, 4].map((i) => (
                                    <div
                                        key={i}
                                        className="h-32 bg-gray-800/50 rounded-xl animate-pulse"
                                    ></div>
                                ))}
                            </div>
                        ) : responseError ? (
                            <div className="p-8 bg-red-500/10 border border-red-500/20 rounded-xl text-center">
                                <FiAlertCircle className="text-red-400 text-4xl mx-auto mb-3" />
                                <p className="text-red-400">
                                    Failed to load dashboard data
                                </p>
                                <button
                                    onClick={() =>
                                        fetchData(
                                            import.meta.env.VITE_API_BASE_URL + "/admin/dashboard",
                                            token,
                                        )
                                    }
                                    className="mt-3 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-sm transition-colors"
                                >
                                    Try Again
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {statsData.map((stat) => (
                                    <StatsCard key={stat.id} {...stat} />
                                ))}
                            </div>
                        )}
                    </section>

                    {/* RECENT ACTIVITY WITH GLASS EFFECT */}
                    <section>
                        <div className="p-6 rounded-2xl bg-[#1B1C4A]/40 backdrop-blur-sm border border-gray-700/50">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-semibold flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                                    Recent Activity
                                </h3>
                                {notifications.length > 0 && (
                                    <span className="text-xs text-gray-400">
                                        Last 5 notifications
                                    </span>
                                )}
                            </div>

                            {loading ? (
                                <div className="space-y-3">
                                    {[1, 2, 3].map((i) => (
                                        <div
                                            key={i}
                                            className="h-16 bg-gray-700/30 rounded-lg animate-pulse"
                                        ></div>
                                    ))}
                                </div>
                            ) : notifications.length > 0 ? (
                                <NotificationsList
                                    notifications={notifications}
                                    maxItems={5}
                                />
                            ) : (
                                <div className="py-8 text-center">
                                    <div className="w-12 h-12 bg-gray-700/30 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <FiBell className="text-gray-500 text-xl" />
                                    </div>
                                    <p className="text-gray-500">
                                        No recent notifications
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>
                </main>
            </div>
        </div>
    );
}

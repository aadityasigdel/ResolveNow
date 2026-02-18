import { useEffect, useState } from "react";
import { FaBell, FaCircle, FaCheckCircle } from "react-icons/fa";
import { IoMdCheckmarkCircle } from "react-icons/io";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import Navbar from "../../components/Layout/Navbar";
import useFetchData from "../../hooks/FetchData.js";

export default function Notification() {
    const { fetchData, result, loading, responseError } = useFetchData();
    const token = useSelector((state) => state.auth.token);

    const [filter, setFilter] = useState("all");
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        if (!token) return;

        const s = io("http://localhost:3000", {
            auth: { token },
        });

        setSocket(s);

        s.on("new-notification", (data) => {
            console.log("New notification:", data);
            fetchData("http://localhost:3000/api/notification/list", token);
        });

        return () => {
            s.disconnect();
        };
    }, [token]);

    useEffect(() => {
        if (token) {
            fetchData("http://localhost:3000/api/notification/list", token);
        }
    }, [token]);

    const items = result?.data || [];

    const unreadCount = items.filter((n) => !n.is_read).length;
    const readCount = items.filter((n) => n.is_read).length;

    const filteredItems = items.filter((n) => {
        if (filter === "unread") return !n.is_read;
        if (filter === "read") return n.is_read;
        return true;
    });

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#0F172A] to-[#0B1120]">
            <Navbar />

            <div className="max-w-4xl mx-auto w-full p-4 md:p-6">
                {/* Header Section */}
                <div className="bg-[#14184B]/50  backdrop-blur-sm rounded-2xl p-6 mb-8 border border-white/10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-blue-600/20 rounded-xl">
                                <FaBell className="text-blue-400 text-xl" />
                            </div>
                            <div>
                                <h1 className="text-white text-2xl font-bold">
                                    Notifications
                                </h1>
                                <p className="text-white/60 text-sm">
                                    {unreadCount} unread • {items.length} total
                                </p>
                            </div>
                        </div>

                        {/* Filter Tabs */}
                        <div className="flex gap-1 p-1 bg-white/5 rounded-xl w-fit">
                            {[
                                {
                                    key: "all",
                                    label: "All",
                                    count: items.length,
                                },
                                {
                                    key: "unread",
                                    label: "Unread",
                                    count: unreadCount,
                                },
                                {
                                    key: "read",
                                    label: "Read",
                                    count: readCount,
                                },
                            ].map(({ key, label, count }) => (
                                <button
                                    key={key}
                                    onClick={() => setFilter(key)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                        filter === key
                                            ? "bg-blue-600/40 text-white shadow-lg"
                                            : "text-white/70 hover:text-white hover:bg-white/5"
                                    }`}
                                >
                                    {label}{" "}
                                    <span className="ml-1 opacity-80">
                                        ({count})
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Loading & Error States */}
                {loading && (
                    <div className="space-y-3">
                        {[...Array(3)].map((_, i) => (
                            <div
                                key={i}
                                className="p-4 rounded-xl bg-white/5 animate-pulse"
                            >
                                <div className="h-4 bg-white/10 rounded w-1/4 mb-3"></div>
                                <div className="h-3 bg-white/10 rounded w-3/4 mb-2"></div>
                                <div className="h-2 bg-white/10 rounded w-1/4"></div>
                            </div>
                        ))}
                    </div>
                )}

                {responseError && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6">
                        <p className="text-red-400 text-center">
                            {responseError}
                        </p>
                    </div>
                )}

                {/* Notifications List */}
                <div className="space-y-3">
                    {filteredItems.map((item) => (
                        <div
                            key={item.notification_id}
                            className={`group p-5 rounded-xl transition-all duration-300 hover:scale-[1.01] ${
                                item.is_read
                                    ? "bg-white/5 hover:bg-white/10"
                                    : "bg-blue-600/20 border border-blue-500/30 shadow-lg shadow-blue-500/10"
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                {/* Status Indicator */}
                                <div className="pt-1">
                                    {item.is_read ? (
                                        <IoMdCheckmarkCircle className="text-blue-400/60 text-lg" />
                                    ) : (
                                        <FaCircle className="text-blue-400 text-xs animate-pulse" />
                                    )}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                        <span
                                            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                item.is_read
                                                    ? "bg-white/10 text-white/80"
                                                    : "bg-blue-500/30 text-blue-300"
                                            }`}
                                        >
                                            {item.type
                                                .replace(/_/g, " ")
                                                .toUpperCase()}
                                        </span>
                                        {!item.is_read && (
                                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300">
                                                NEW
                                            </span>
                                        )}
                                    </div>

                                    <p className="text-white mb-2 leading-relaxed">
                                        {item.message}
                                    </p>

                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-white/50">
                                            {new Date(
                                                item.created_at,
                                            ).toLocaleString("en-US", {
                                                weekday: "short",
                                                month: "short",
                                                day: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </span>

                                        {!item.is_read && (
                                            <button className="text-xs text-blue-400 hover:text-blue-300 opacity-0 group-hover:opacity-100 transition-opacity">
                                                Mark as read
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Empty State */}
                {!loading && filteredItems.length === 0 && (
                    <div className="text-center py-16">
                        <div className="inline-flex p-4 rounded-2xl bg-white/5 mb-4">
                            <FaBell className="text-white/30 text-3xl" />
                        </div>
                        <h3 className="text-white text-xl font-semibold mb-2">
                            No notifications
                        </h3>
                        <p className="text-white/60 max-w-sm mx-auto">
                            {filter === "all"
                                ? "You're all caught up! No notifications to display."
                                : `No ${filter} notifications at the moment.`}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

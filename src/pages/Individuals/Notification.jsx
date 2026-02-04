import { useState } from "react";
import { FaBell } from "react-icons/fa";
import Navbar from "../../components/Layout/Navbar";

// Initial data
const initialNotifications = [
    {
        id: 1,
        title: "Complaint Acknowledged",
        message:
            "Your complaint regarding the Water Pump issue has been received and is being reviewed.",
        date: "2025/12/12",
        read: false,
    },
    {
        id: 2,
        title: "Update Available",
        message:
            "Maintenance schedule for Water Pump has been updated. Check the new timeline.",
        date: "2025/12/11",
        read: true,
    },
    {
        id: 3,
        title: "Resolution Alert",
        message:
            "Your complaint has been resolved. Please confirm if the issue is fixed.",
        date: "2025/12/10",
        read: false,
    },
];

export default function Notification() {
    const [items, setItems] = useState(initialNotifications);
    const [filter, setFilter] = useState("all");

    const unreadCount = items.filter((n) => !n.read).length;
    const readCount = items.filter((n) => n.read).length;

    const filteredItems = items.filter((n) => {
        if (filter === "unread") return !n.read;
        if (filter === "read") return n.read;
        return true;
    });

    const markAllRead = () => {
        setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    };

    const markOneRead = (id) => {
        setItems((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
        );
    };

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#0F172A] to-[#0B1120]">
            <Navbar />

            {/* Header */}
            <div className="max-w-5xl mx-auto w-full p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-blue-500">
                            <FaBell className="text-white text-xl" />
                        </div>
                        <div>
                            <h1 className="text-white text-2xl font-bold">
                                Notifications
                            </h1>
                            <p className="text-white/60 text-sm">
                                {unreadCount} unread
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={markAllRead}
                        className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-medium text-sm transition shadow-lg"
                    >
                        Mark all read
                    </button>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-4 text-sm">
                    <button
                        onClick={() => setFilter("all")}
                        className={`px-3 py-1.5 rounded-full ${
                            filter === "all"
                                ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                : "bg-white/10 text-white/70"
                        }`}
                    >
                        All ({items.length})
                    </button>

                    <button
                        onClick={() => setFilter("unread")}
                        className={`px-3 py-1.5 rounded-full ${
                            filter === "unread"
                                ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                : "bg-white/10 text-white/70"
                        }`}
                    >
                        Unread ({unreadCount})
                    </button>

                    <button
                        onClick={() => setFilter("read")}
                        className={`px-3 py-1.5 rounded-full ${
                            filter === "read"
                                ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                : "bg-white/10 text-white/70"
                        }`}
                    >
                        Read ({readCount})
                    </button>
                </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-white/10 max-w-5xl mx-auto w-full" />

            {/* Scrollable List */}
            <div className="flex-1 overflow-y-auto">
                <div className="max-w-5xl mx-auto space-y-3 px-6 py-6">
                    {filteredItems.map((item) => (
                        <div
                            key={item.id}
                            className={`relative rounded-xl p-5 shadow-xl hover:shadow-2xl transition-all ${
                                item.read
                                    ? "bg-white/5 border border-white/10"
                                    : "bg-gradient-to-r from-indigo-600/90 to-blue-500/90 border-l-4 border-blue-400"
                            }`}
                        >
                            {!item.read && (
                                <div className="absolute -left-2 top-6 w-2 h-2 rounded-full bg-blue-400 animate-[ping_1.5s_infinite]" />
                            )}

                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                                    <FaBell className="text-white" />
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h3 className="text-white font-semibold">
                                            {item.title}
                                        </h3>
                                        <span className="text-xs px-2 py-1 rounded-full bg-blue-400/20 text-blue-200">
                                            {item.read ? "Read" : "New"}
                                        </span>
                                    </div>
                                    <p className="text-white/80 text-sm">
                                        {item.message}
                                    </p>
                                </div>

                                <div className="flex flex-col items-end gap-2">
                                    <span className="text-white/60 text-xs">
                                        {item.date}
                                    </span>
                                    {!item.read && (
                                        <button
                                            onClick={() => markOneRead(item.id)}
                                            className="text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                                        >
                                            Mark read
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    {filteredItems.length === 0 && (
                        <div className="text-center py-20">
                            <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4">
                                <FaBell className="text-white/40 text-3xl" />
                            </div>
                            <h3 className="text-white text-xl font-semibold mb-2">
                                No notifications
                            </h3>
                            <p className="text-white/60">
                                You're all caught up.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

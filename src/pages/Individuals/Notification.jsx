import { useEffect, useState } from "react";
import { FaBell } from "react-icons/fa";
import { useSelector } from "react-redux";
import Navbar from "../../components/Layout/Navbar";
import useFetchData from "../../hooks/FetchData";

export default function Notification() {
    const token = useSelector((state) => state.auth.token);
    const { fetchData, result, loading, responseError } = useFetchData();

    const [filter, setFilter] = useState("all");

    useEffect(() => {
        if (token) {
            fetchData("http://localhost:3000/api/notification/list", token);
        }
    }, [token]);

    // IMPORTANT: match your backend shape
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

            <div className="max-w-5xl mx-auto w-full p-6">
                <div className="flex items-center gap-3 mb-6">
                    <FaBell className="text-white text-xl" />
                    <h1 className="text-white text-2xl font-bold">
                        Notifications ({unreadCount} unread)
                    </h1>
                </div>

                {/* Filters */}
                <div className="flex gap-4 mb-6 text-white">
                    <button onClick={() => setFilter("all")}>
                        All ({items.length})
                    </button>
                    <button onClick={() => setFilter("unread")}>
                        Unread ({unreadCount})
                    </button>
                    <button onClick={() => setFilter("read")}>
                        Read ({readCount})
                    </button>
                </div>

                {/* States */}
                {loading && <p className="text-white/60">Loading...</p>}
                {responseError && (
                    <p className="text-red-400">{responseError}</p>
                )}

                {/* List */}
                {filteredItems.map((item) => (
                    <div
                        key={item.id}
                        className={`p-4 rounded-xl mb-3 ${
                            item.is_read
                                ? "bg-white/5"
                                : "bg-blue-600/40 border-l-4 border-blue-400"
                        }`}
                    >
                        <p className="text-white font-semibold">
                            {item.type.replace("_", " ").toUpperCase()}
                        </p>

                        <p className="text-white/80">{item.message}</p>

                        <span className="text-xs text-white/50">
                            {new Date(item.created_at).toLocaleString()}
                        </span>
                    </div>
                ))}

                {!loading && filteredItems.length === 0 && (
                    <p className="text-white/60 text-center mt-20">
                        No notifications
                    </p>
                )}
            </div>
        </div>
    );
}

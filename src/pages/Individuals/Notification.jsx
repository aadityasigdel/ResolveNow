import { useEffect, useState, useMemo, useCallback } from "react";
import { FaBell, FaCircle, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { IoMdCheckmarkCircle } from "react-icons/io";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import Navbar from "../../components/layout/Navbar";
import useFetchData from "../../hooks/FetchData";
import usePatchData from "../../hooks/PatchData";

const API_URL = import.meta.env.VITE_API_BASE_URL + "";
const PAGE_SIZE = 8;

// ─── Pagination Controls Component ────────────────────────────────────────────
function Pagination({ currentPage, totalPages, onPageChange }) {
    if (totalPages <= 1) return null;

    const pages = [];
    const delta = 1; // pages to show around current
    const left = Math.max(2, currentPage - delta);
    const right = Math.min(totalPages - 1, currentPage + delta);

    pages.push(1);
    if (left > 2) pages.push("...");
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages - 1) pages.push("...");
    if (totalPages > 1) pages.push(totalPages);

    return (
        <div className="flex items-center justify-center gap-1 mt-8 flex-wrap">
            {/* Prev */}
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium
                    bg-white/5 border border-white/10 text-white/70
                    hover:bg-blue-600/20 hover:border-blue-500/40 hover:text-white
                    disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
                <FaChevronLeft className="text-xs" /> Prev
            </button>

            {pages.map((p, idx) =>
                p === "..." ? (
                    <span key={`ellipsis-${idx}`} className="px-2 text-white/40 select-none">
                        …
                    </span>
                ) : (
                    <button
                        key={p}
                        onClick={() => onPageChange(p)}
                        className={`w-9 h-9 rounded-lg text-sm font-semibold transition-all border
                            ${p === currentPage
                                ? "bg-blue-600/40 border-blue-500/60 text-white shadow-lg shadow-blue-500/10"
                                : "bg-white/5 border-white/10 text-white/70 hover:bg-blue-600/20 hover:border-blue-500/40 hover:text-white"
                            }`}
                    >
                        {p}
                    </button>
                )
            )}

            {/* Next */}
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium
                    bg-white/5 border border-white/10 text-white/70
                    hover:bg-blue-600/20 hover:border-blue-500/40 hover:text-white
                    disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
                Next <FaChevronRight className="text-xs" />
            </button>
        </div>
    );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function Notification() {
    const { fetchData, result, loading, responseError } = useFetchData();
    const { patchData } = usePatchData();
    const token = useSelector((state) => state.auth.token);

    const [filter, setFilter] = useState("all");
    const [items, setItems] = useState([]);
    const [markingAsRead, setMarkingAsRead] = useState(new Set());
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    // ── Socket – prepend live notifications ──────────────────────────────────
    useEffect(() => {
        if (!token) return;
        const socket = io(API_URL, { auth: { token } });
        socket.on("new-notification", (data) => {
            setItems((prev) => [data, ...prev]);
            setTotalCount((c) => c + 1);
        });
        return () => socket.disconnect();
    }, [token]);

    // ── Fetch page from API ───────────────────────────────────────────────────
    const loadPage = useCallback(
        (page) => {
            if (token) {
                fetchData(
                    `${API_URL}/api/notification/list?page=${page}&limit=${PAGE_SIZE}`,
                    token,
                );
            }
        },
        [token, fetchData],
    );

    useEffect(() => { loadPage(1); }, [token]);         // initial load

    useEffect(() => {
        if (result?.data) {
            setItems(result.data);
            setTotalPages(result.totalPages ?? 1);
            setTotalCount(result.total ?? result.data.length);
            setCurrentPage(result.page ?? 1);
        }
    }, [result]);

    // ── Handle page change ────────────────────────────────────────────────────
    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages) return;
        window.scrollTo({ top: 0, behavior: "smooth" });
        loadPage(page);
    };

    // ── Counts (from current page; filter also client-side) ───────────────────
    const { unreadCount, readCount, filteredItems } = useMemo(() => {
        const unread = items.filter((n) => !n.is_read).length;
        const read = items.filter((n) => n.is_read).length;
        const filtered = items.filter((n) => {
            if (filter === "unread") return !n.is_read;
            if (filter === "read") return n.is_read;
            return true;
        });
        return { unreadCount: unread, readCount: read, filteredItems: filtered };
    }, [items, filter]);

    // ── Mark as read ──────────────────────────────────────────────────────────
    const handleMarkAsRead = useCallback(
        async (id) => {
            const target = items.find((i) => i.notification_id === id);
            if (!target || target.is_read || markingAsRead.has(id)) return;

            setMarkingAsRead((prev) => new Set(prev).add(id));
            setItems((prev) =>
                prev.map((item) =>
                    item.notification_id === id ? { ...item, is_read: true } : item,
                ),
            );

            try {
                await patchData(`${API_URL}/api/notification/${id}/read`, {}, token);
            } catch {
                setItems((prev) =>
                    prev.map((item) =>
                        item.notification_id === id ? { ...item, is_read: false } : item,
                    ),
                );
            } finally {
                setMarkingAsRead((prev) => {
                    const next = new Set(prev);
                    next.delete(id);
                    return next;
                });
            }
        },
        [items, markingAsRead, patchData, token],
    );

    // ── Date formatter ────────────────────────────────────────────────────────
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const diffMs = Date.now() - date;
        const mins = Math.floor(diffMs / 60000);
        const hours = Math.floor(mins / 60);
        const days = Math.floor(hours / 24);

        if (mins < 1) return "Just now";
        if (mins < 60) return `${mins}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    };

    // ── When filter changes, reset to page 1 ─────────────────────────────────
    // (filter is client-side within the fetched page)

    // ── Skeleton loader rows ──────────────────────────────────────────────────
    const SkeletonRows = () => (
        <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
                <div key={i} className="h-20 bg-white/5 rounded-xl animate-pulse" />
            ))}
        </div>
    );

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#0F172A] to-[#0B1120]">
            <Navbar />

            <div className="max-w-4xl mx-auto w-full p-4 md:p-6">

                {/* ── HEADER ─────────────────────────────────────────────── */}
                <div className="bg-[#14184B]/50 backdrop-blur-sm rounded-2xl p-6 mb-8 border border-white/10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-blue-600/20 rounded-xl">
                                <FaBell className="text-blue-400 text-xl" />
                            </div>
                            <div>
                                <h1 className="text-white text-2xl font-bold">Notifications</h1>
                                <p className="text-white/60 text-sm">
                                    {totalCount} total
                                    {unreadCount > 0 && (
                                        <span className="ml-2 px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded-full text-xs font-semibold">
                                            {unreadCount} unread on this page
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* Filter tabs */}
                        <div className="flex gap-1 p-1 bg-white/5 rounded-xl w-fit">
                            {[
                                { key: "all", label: "All", count: items.length },
                                { key: "unread", label: "Unread", count: unreadCount },
                                { key: "read", label: "Read", count: readCount },
                            ].map(({ key, label, count }) => (
                                <button
                                    key={key}
                                    onClick={() => setFilter(key)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
                                        ${filter === key
                                            ? "bg-blue-600/40 text-white shadow-lg"
                                            : "text-white/70 hover:text-white hover:bg-white/5"
                                        }`}
                                >
                                    {label}{" "}
                                    <span className="ml-1 opacity-80">({count})</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── ERROR ──────────────────────────────────────────────── */}
                {responseError && (
                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-6">
                        <p className="text-red-400 text-center">{responseError}</p>
                    </div>
                )}

                {/* ── LIST ───────────────────────────────────────────────── */}
                {loading ? (
                    <SkeletonRows />
                ) : (
                    <div className="space-y-3">
                        {filteredItems.map((item) => (
                            <div
                                key={item.notification_id}
                                className={`group p-5 rounded-xl transition-all duration-300 hover:scale-[1.01]
                                    ${item.is_read
                                        ? "bg-white/5 hover:bg-white/10"
                                        : "bg-blue-600/20 border border-blue-500/30 shadow-lg shadow-blue-500/10"
                                    }`}
                            >
                                <div className="flex items-start gap-3">
                                    <div className="pt-1">
                                        {item.is_read ? (
                                            <IoMdCheckmarkCircle className="text-blue-400/60 text-lg" />
                                        ) : (
                                            <FaCircle className="text-blue-400 text-xs animate-pulse" />
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2 mb-2">
                                            <span
                                                className={`px-2.5 py-1 rounded-full text-xs font-semibold
                                                    ${item.is_read
                                                        ? "bg-white/10 text-white/80"
                                                        : "bg-blue-500/30 text-blue-300"
                                                    }`}
                                            >
                                                {item.type.replace(/_/g, " ").toUpperCase()}
                                            </span>
                                            {!item.is_read && (
                                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300">
                                                    NEW
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-white mb-2 leading-relaxed">{item.message}</p>

                                        <div className="flex items-center justify-between">
                                            <span className="text-xs text-white/50">
                                                {formatDate(item.created_at)}
                                            </span>

                                            {!item.is_read && (
                                                <button
                                                    onClick={() => handleMarkAsRead(item.notification_id)}
                                                    disabled={markingAsRead.has(item.notification_id)}
                                                    className={`text-xs transition-opacity
                                                        ${markingAsRead.has(item.notification_id)
                                                            ? "text-blue-400/50 cursor-not-allowed"
                                                            : "text-blue-400 hover:text-blue-300 opacity-0 group-hover:opacity-100"
                                                        }`}
                                                >
                                                    {markingAsRead.has(item.notification_id)
                                                        ? "Marking…"
                                                        : "Mark as read"}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── EMPTY STATE ─────────────────────────────────────────── */}
                {!loading && filteredItems.length === 0 && (
                    <div className="text-center py-16">
                        <FaBell className="text-white/30 text-3xl mx-auto mb-4" />
                        <h3 className="text-white text-xl font-semibold mb-2">No notifications</h3>
                        <p className="text-white/60">
                            {filter === "all" ? "You're all caught up!" : `No ${filter} notifications on this page.`}
                        </p>
                    </div>
                )}

                {/* ── PAGINATION ──────────────────────────────────────────── */}
                {!loading && (
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                    />
                )}

                {/* Page info label */}
                {!loading && totalPages > 1 && (
                    <p className="text-center text-white/40 text-xs mt-3">
                        Page {currentPage} of {totalPages} · {totalCount} total notifications
                    </p>
                )}
            </div>
        </div>
    );
}

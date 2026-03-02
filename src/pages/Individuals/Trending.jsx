import { useCallback, useEffect, useMemo, useState } from "react";
import { FaFilter, FaSearch, FaSpinner, FaSync } from "react-icons/fa";
import { FiAlertCircle } from "react-icons/fi";
import { useSelector } from "react-redux";
import Navbar from "../../components/Layout/Navbar";
import PostCard from "../../components/Layout/PostCard";
import InputField from "../../components/ReusableComponents/InputField.jsx";
import Vote from "../../features/complaints/FeedFeatures/Vote";
import useFetchData from "../../hooks/FetchData.js";

export default function Trending() {
    const token = useSelector((state) => state.auth.token);

    const {
        fetchData,
        result: response,
        loading,
        responseError,
    } = useFetchData();

    const [page, setPage] = useState(1);
    const [allPosts, setAllPosts] = useState([]);
    const [hasMore, setHasMore] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    const [priority, setPriority] = useState("all");
    const [sortBy, setSortBy] = useState("none");
    const [onlyCritical, setOnlyCritical] = useState(false);

    const [showFilters, setShowFilters] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Fetch trending
    useEffect(() => {
        if (token && hasMore) {
            fetchData(`http://localhost:3000/api/trending?page=${page}`, token);
        }
    }, [token, page, hasMore]);

    // Append results
    useEffect(() => {
        if (!response?.data) return;

        const newData = response.data;

        if (newData.length > 0) {
            setAllPosts((prev) => {
                const ids = new Set(prev.map((p) => p.complaint_id));
                const unique = newData.filter((f) => !ids.has(f.complaint_id));
                return [...prev, ...unique];
            });
        } else {
            setHasMore(false);
        }

        setIsRefreshing(false);
    }, [response]);

    // Refresh
    const handleRefresh = useCallback(() => {
        setIsRefreshing(true);
        setAllPosts([]);
        setPage(1);
        setHasMore(true);
        if (token) {
            fetchData(`http://localhost:3000/api/trending?page=1`, token);
        }
    }, [token]);

    // Vote sync
    const handleVoteSuccess = useCallback((updatedData) => {
        setAllPosts((prev) =>
            prev.map((p) =>
                p.complaint_id === updatedData.complaint_id
                    ? { ...p, vote_count: updatedData.vote_count }
                    : p,
            ),
        );
    }, []);

    // Filtering + sorting
    const filteredPosts = useMemo(() => {
        return allPosts
            .filter((post) => {
                if (searchQuery.trim()) {
                    const q = searchQuery.toLowerCase();
                    const match =
                        post.title?.toLowerCase().includes(q) ||
                        post.description?.toLowerCase().includes(q) ||
                        post.address?.toLowerCase().includes(q);
                    if (!match) return false;
                }

                if (priority !== "all" && post.priority !== priority)
                    return false;

                if (onlyCritical && post.priority !== "High") return false;

                return true;
            })
            .sort((a, b) => {
                if (sortBy === "newest") {
                    return (
                        new Date(b.submission_date) -
                        new Date(a.submission_date)
                    );
                }
                if (sortBy === "votes") {
                    return (b.vote_count || 0) - (a.vote_count || 0);
                }
                return 0;
            });
    }, [allPosts, searchQuery, priority, onlyCritical, sortBy]);

    const formatDate = (d) => {
        const date = new Date(d);
        const diff = (Date.now() - date) / 60000;
        if (diff < 60) return `${Math.floor(diff)} min ago`;
        if (diff < 1440) return `${Math.floor(diff / 60)} hr ago`;
        return date.toLocaleDateString();
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case "High":
                return "text-red-500";
            case "Medium":
                return "text-yellow-500";
            case "Low":
                return "text-green-500";
            default:
                return "text-gray-400";
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0b132b] via-[#0f172a] to-[#020617]">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            <div className="px-4 py-6 max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-white">
                            Trending Complaints
                        </h1>
                        <p className="text-gray-400">
                            Most voted community issues
                        </p>
                    </div>

                    <button
                        onClick={handleRefresh}
                        disabled={isRefreshing || loading}
                        className="flex items-center gap-2 px-4 py-2 bg-[#1e293b] text-white rounded-lg hover:bg-[#334155]"
                    >
                        {isRefreshing ? (
                            <FaSpinner className="animate-spin" />
                        ) : (
                            <FaSync />
                        )}
                        Refresh
                    </button>
                </div>

                {/* Search */}
                <div className="relative max-w-2xl mb-6">
                    <InputField
                        placeholder="Search complaints..."
                        icon={<FaSearch className="text-gray-400" />}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-[#1a2036]"
                    />
                </div>

                {/* Filters */}
                <div className="bg-[#14184B]/50 rounded-xl border border-[#2d3748] p-4 mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-2 text-white">
                            <FaFilter />
                            Filters
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="text-gray-400 hover:text-white"
                        >
                            {showFilters ? "Hide" : "Show"}
                        </button>
                    </div>

                    {showFilters && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                                className="bg-[#1a2036] text-white px-3 py-2 rounded-lg"
                            >
                                <option value="all">All Priorities</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>

                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="bg-[#1a2036] text-white px-3 py-2 rounded-lg"
                            >
                                <option value="none">Default</option>
                                <option value="newest">Newest</option>
                                <option value="votes">Most Voted</option>
                            </select>

                            <button
                                onClick={() => {
                                    setPriority("all");
                                    setSortBy("none");
                                    setOnlyCritical(false);
                                    setSearchQuery("");
                                }}
                                className="border border-gray-500 text-gray-300 rounded-lg"
                            >
                                Reset
                            </button>
                        </div>
                    )}
                </div>

                {/* Error */}
                {responseError && (
                    <div className="bg-red-900/20 border border-red-700 rounded-lg p-6 text-center mb-8">
                        <FiAlertCircle className="text-4xl text-red-500 mx-auto mb-2" />
                        <p className="text-red-300">
                            Failed to load complaints
                        </p>
                    </div>
                )}

                {/* Posts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {filteredPosts.map((c) => (
                        <PostCard
                            key={c.complaint_id}
                            complaintId={c.complaint_id}
                            user={c.name || "Anonymous"}
                            avatar={c.user_avatar}
                            timeAgo={formatDate(c.submission_date)}
                            title={c.title}
                            description={c.description}
                            imageUrl={`http://localhost:3000/${c.img_proof}`}
                            critical={c.priority === "High"}
                            votes={c.vote_count || 0}
                            reviews={c.feedback_count || 0}
                            location={c.address || "Unknown"}
                            additionalInfo={
                                <div
                                    className={`text-sm ${getPriorityColor(
                                        c.priority,
                                    )}`}
                                >
                                    {c.priority} Priority
                                </div>
                            }
                            VoteComponent={() => (
                                <Vote
                                    complaintId={c.complaint_id}
                                    onVoteSuccess={handleVoteSuccess}
                                />
                            )}
                        />
                    ))}
                </div>

                {/* Load More */}
                {hasMore && !loading && (
                    <div className="text-center mt-10">
                        <button
                            onClick={() => setPage((p) => p + 1)}
                            className="px-8 py-3 bg-blue-600 text-white rounded-full hover:bg-blue-700"
                        >
                            Load More
                        </button>
                    </div>
                )}

                {loading && (
                    <div className="text-center py-8">
                        <FaSpinner className="animate-spin text-blue-400 mx-auto" />
                    </div>
                )}
            </div>
        </div>
    );
}

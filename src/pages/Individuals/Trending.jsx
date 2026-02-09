import { useEffect, useState, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/Layout/Navbar";
import PostCard from "../../components/Layout/PostCard";
import Vote from "../../features/complaints/FeedFeatures/Vote";
import useFetchData from "../../hooks/FetchData";
import InputField from "../../components/UI/InputField";
import {
    FaSearch,
    FaFilter,
    FaSortAmountDown,
    FaMapMarkerAlt,
    FaExclamationTriangle,
    FaSync,
    FaSpinner,
} from "react-icons/fa";
import { FiAlertCircle } from "react-icons/fi";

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

    // Filters
    const [priority, setPriority] = useState("all");
    const [sortBy, setSortBy] = useState("newest");
    const [maxDistance, setMaxDistance] = useState("all");
    const [onlyCritical, setOnlyCritical] = useState(false);

    // UI states
    const [showFilters, setShowFilters] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Fetch feed
    useEffect(() => {
        if (token && hasMore) {
            fetchData(`http://localhost:3000/api/getFeed?page=${page}`, token);
        }
    }, [token, page, hasMore]);

    // Append data
    useEffect(() => {
        if (!response?.data) return;

        const newData = response.data;

        if (newData.length > 0) {
            setAllPosts((prev) => {
                const ids = new Set(prev.map((p) => p.complaint_id));
                const unique = newData.filter((f) => !ids.has(f.complaint_id));
                return [...prev, ...unique];
            });
        } else if (page > 1) {
            setHasMore(false);
        }
        setIsRefreshing(false);
    }, [response, page]);

    // Handle refresh
    const handleRefresh = useCallback(() => {
        setIsRefreshing(true);
        setAllPosts([]);
        setPage(1);
        setHasMore(true);
        if (token) {
            fetchData(`http://localhost:3000/api/getFeed?page=1`, token);
        }
    }, [token, fetchData]);

    // Vote update
    const handleVoteSuccess = useCallback((updatedData) => {
        setAllPosts((prev) =>
            prev.map((p) =>
                p.complaint_id === updatedData.complaint_id
                    ? { ...p, vote_count: updatedData.vote_count }
                    : p,
            ),
        );
    }, []);

    // Memoized filter
    const filteredPosts = useMemo(() => {
        return allPosts
            .filter((post) => {
                // Search
                if (searchQuery.trim()) {
                    const q = searchQuery.toLowerCase();
                    const match =
                        post.title?.toLowerCase().includes(q) ||
                        post.description?.toLowerCase().includes(q) ||
                        post.address?.toLowerCase().includes(q);
                    if (!match) return false;
                }

                // Priority
                if (priority !== "all" && post.priority !== priority) {
                    return false;
                }

                // Only critical
                if (onlyCritical && post.priority !== "High") {
                    return false;
                }

                // Distance
                if (maxDistance !== "all" && post.distance_km != null) {
                    if (post.distance_km > Number(maxDistance)) return false;
                }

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
                if (sortBy === "distance") {
                    return (a.distance_km || 999) - (b.distance_km || 999);
                }
                return 0;
            });
    }, [allPosts, searchQuery, priority, onlyCritical, maxDistance, sortBy]);

    const handleSearch = (q) => {
        setSearchQuery(q);
        setHasMore(!q.trim());
    };

    const formatDistance = (km) => {
        if (km == null) return "Unknown";
        if (km < 1) return `${(km * 1000).toFixed(0)} m`;
        return `${km.toFixed(1)} km`;
    };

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

    const activeFilterCount = [
        priority !== "all",
        sortBy !== "newest",
        maxDistance !== "all",
        onlyCritical,
    ].filter(Boolean).length;

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0b132b] via-[#0f172a] to-[#020617]">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            {/* Header */}
            <div className="px-4 py-6">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold text-white mb-2">
                                Trending Complaints
                            </h1>
                            <p className="text-gray-400">
                                Stay updated with community-reported issues
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            <button
                                onClick={handleRefresh}
                                disabled={isRefreshing || loading}
                                className="flex items-center gap-2 px-4 py-2 bg-[#1e293b] text-white rounded-lg hover:bg-[#334155] transition-colors disabled:opacity-50"
                            >
                                {isRefreshing ? (
                                    <FaSpinner className="animate-spin" />
                                ) : (
                                    <FaSync />
                                )}
                                Refresh
                            </button>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="relative max-w-2xl mx-auto mb-8">
                        <InputField
                            placeholder="Search complaints by title, description, or location..."
                            icon={<FaSearch className="text-gray-400" />}
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="bg-[#1a2036] border-[#2d3748] focus:border-blue-500"
                        />
                        {searchQuery && (
                            <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-sm text-gray-400">
                                {filteredPosts.length} results
                            </span>
                        )}
                    </div>

                    {/* Filter Controls */}
                    <div className="bg-[#14184B]/50 backdrop-blur-sm rounded-xl border border-[#2d3748] p-4 mb-8">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <FaFilter className="text-blue-400" />
                                <h2 className="text-lg font-semibold text-white">
                                    Filters
                                </h2>
                                {activeFilterCount > 0 && (
                                    <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
                                        {activeFilterCount} active
                                    </span>
                                )}
                            </div>
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="text-gray-400 hover:text-white transition-colors"
                            >
                                {showFilters ? "Hide" : "Show"} Filters
                            </button>
                        </div>

                        {/* Filter Options - Collapsible */}
                        {showFilters && (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#2d3748]">
                                {/* Priority Filter */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                                        <FaExclamationTriangle />
                                        Priority
                                    </label>
                                    <select
                                        value={priority}
                                        onChange={(e) =>
                                            setPriority(e.target.value)
                                        }
                                        className="w-full bg-[#1a2036] text-white px-3 py-2 rounded-lg border border-[#2d3748] focus:border-blue-500 focus:outline-none"
                                    >
                                        <option value="all">
                                            All Priorities
                                        </option>
                                        <option value="High">
                                            High Priority
                                        </option>
                                        <option value="Medium">
                                            Medium Priority
                                        </option>
                                        <option value="Low">
                                            Low Priority
                                        </option>
                                    </select>
                                </div>

                                {/* Sort By */}
                                <div>
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-2">
                                        <FaSortAmountDown />
                                        Sort By
                                    </label>
                                    <select
                                        value={sortBy}
                                        onChange={(e) =>
                                            setSortBy(e.target.value)
                                        }
                                        className="w-full bg-[#1a2036] text-white px-3 py-2 rounded-lg border border-[#2d3748] focus:border-blue-500 focus:outline-none"
                                    >
                                        <option value="newest">
                                            Newest First
                                        </option>
                                        <option value="votes">
                                            Most Voted
                                        </option>
                                        <option value="distance">
                                            Nearest First
                                        </option>
                                    </select>
                                </div>

                                {/* Reset Button */}
                                <div className="md:col-span-2 lg:col-span-4 pt-4 border-t border-[#2d3748]">
                                    <button
                                        onClick={() => {
                                            setPriority("all");
                                            setSortBy("newest");
                                            setMaxDistance("all");
                                            setOnlyCritical(false);
                                            setSearchQuery("");
                                            setHasMore(true);
                                        }}
                                        className="px-6 py-2 border border-gray-600 text-gray-300 rounded-lg hover:border-gray-400 hover:text-white transition-colors"
                                    >
                                        Reset All Filters
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Posts Grid */}
                    <div className="max-w-6xl mx-auto">
                        {/* Loading States */}
                        {loading && page === 1 && (
                            <div className="flex justify-center items-center py-20">
                                <div className="text-center">
                                    <FaSpinner className="animate-spin text-4xl text-blue-400 mx-auto mb-4" />
                                    <p className="text-gray-400">
                                        Loading complaints...
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Error State */}
                        {responseError && (
                            <div className="bg-red-900/20 border border-red-700 rounded-lg p-6 text-center my-8">
                                <FiAlertCircle className="text-4xl text-red-500 mx-auto mb-4" />
                                <h3 className="text-xl font-semibold text-white mb-2">
                                    Error Loading Data
                                </h3>
                                <p className="text-gray-300">
                                    {responseError.message ||
                                        "Failed to load complaints"}
                                </p>
                                <button
                                    onClick={handleRefresh}
                                    className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                                >
                                    Try Again
                                </button>
                            </div>
                        )}

                        {/* Empty State */}
                        {!loading && filteredPosts.length === 0 && (
                            <div className="text-center py-20">
                                <FaSearch className="text-6xl text-gray-600 mx-auto mb-4" />
                                <h3 className="text-2xl font-semibold text-white mb-2">
                                    {searchQuery
                                        ? "No matching complaints found"
                                        : "No complaints yet"}
                                </h3>
                                <p className="text-gray-400 max-w-md mx-auto">
                                    {searchQuery
                                        ? "Try adjusting your search or filters to find what you're looking for."
                                        : "Be the first to report an issue in your community!"}
                                </p>
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery("")}
                                        className="mt-4 text-blue-400 hover:text-blue-300"
                                    >
                                        Clear search
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Posts List */}
                        {filteredPosts.length > 0 && (
                            <>
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                                    {filteredPosts.map((c) => (
                                        <div
                                            key={c.complaint_id}
                                            className="transform transition-transform hover:-translate-y-1"
                                        >
                                            <PostCard
                                                user={
                                                    c.user_name || "Anonymous"
                                                }
                                                avatar={c.user_avatar}
                                                timeAgo={formatDate(
                                                    c.submission_date,
                                                )}
                                                distance={formatDistance(
                                                    c.distance_km,
                                                )}
                                                title={c.title}
                                                description={c.description}
                                                imageUrl={c.img_proof}
                                                critical={c.priority === "High"}
                                                votes={c.vote_count || 0}
                                                reviews={c.feedback_count || 0}
                                                location={
                                                    c.address || "Unknown"
                                                }
                                                additionalInfo={
                                                    <div
                                                        className={`text-sm font-medium ${getPriorityColor(c.priority)}`}
                                                    >
                                                        {c.priority} Priority
                                                    </div>
                                                }
                                                VoteComponent={() => (
                                                    <Vote
                                                        complaintId={
                                                            c.complaint_id
                                                        }
                                                        userId={token?.userId}
                                                        onVoteSuccess={
                                                            handleVoteSuccess
                                                        }
                                                    />
                                                )}
                                            />
                                        </div>
                                    ))}
                                </div>

                                {/* Load More */}
                                {hasMore && !loading && !searchQuery && (
                                    <div className="text-center mt-12 mb-8">
                                        <button
                                            onClick={() =>
                                                setPage((p) => p + 1)
                                            }
                                            disabled={loading}
                                            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {loading ? (
                                                <span className="flex items-center gap-2">
                                                    <FaSpinner className="animate-spin" />
                                                    Loading...
                                                </span>
                                            ) : (
                                                "Load More Complaints"
                                            )}
                                        </button>
                                        <p className="text-gray-500 text-sm mt-2">
                                            Showing {allPosts.length} of many
                                            community complaints
                                        </p>
                                    </div>
                                )}
                            </>
                        )}

                        {/* Loading More Indicator */}
                        {loading && page > 1 && (
                            <div className="text-center py-8">
                                <FaSpinner className="animate-spin text-2xl text-blue-400 mx-auto" />
                                <p className="text-gray-400 mt-2">
                                    Loading more complaints...
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

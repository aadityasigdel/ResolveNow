import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/Layout/Navbar";
import MapContainer from "../../components/Map/MapContainer";
import useFetchData from "../../hooks/FetchData.js";
import {
    FiSearch,
    FiFilter,
    FiX,
    FiMapPin,
    FiAlertCircle,
} from "react-icons/fi";

export default function MapPage() {
    const token = useSelector((state) => state.auth.token);
    const { fetchData, result, loading, responseError } = useFetchData();

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [focusedId, setFocusedId] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [showResultsList, setShowResultsList] = useState(false);

    // Use refs to prevent unnecessary re-renders
    const prevSearchRef = useRef(search);
    const prevCategoryRef = useRef(category);
    const searchInputRef = useRef(null);
    const mapKeyRef = useRef(Date.now());

    useEffect(() => {
        if (token) {
            fetchData("http://localhost:3000/api/complaint/all", token);
        }
    }, [token]);

    // Memoize transformed complaints
    const complaints = useMemo(() => {
        if (!result?.data?.rows) return [];

        return result.data.rows
            .filter((c) => c.latitude && c.longitude)
            .map((c) => ({
                id: c.complaint_id,
                lat: Number(c.latitude),
                lng: Number(c.longitude),
                title: c.title,
                description: c.description,
                category: c.category || "Uncategorized",
                imageUrl: c.img_proof || null,
            }));
    }, [result]);

    // Memoize filtered complaints
    const filteredComplaints = useMemo(() => {
        if (!complaints.length) return [];

        return complaints.filter((c) => {
            const matchesSearch =
                !search ||
                c.title.toLowerCase().includes(search.toLowerCase()) ||
                c.description?.toLowerCase().includes(search.toLowerCase());

            const matchesCategory = !category || c.category === category;

            return matchesSearch && matchesCategory;
        });
    }, [complaints, search, category]);

    useEffect(() => {
        const searchChanged = search !== prevSearchRef.current;
        const categoryChanged = category !== prevCategoryRef.current;

        prevSearchRef.current = search;
        prevCategoryRef.current = category;

        if ((search || category) && filteredComplaints.length > 0) {
            const timer = setTimeout(() => {
                setFocusedId(filteredComplaints[0].id);
            }, 500);

            return () => clearTimeout(timer);
        } else if (!search && !category) {
            setFocusedId(null);
        }
    }, [search, category, filteredComplaints]);

    // Separate effect for initial data load with filters
    useEffect(() => {
        if (
            (search || category) &&
            filteredComplaints.length > 0 &&
            !focusedId
        ) {
            setFocusedId(filteredComplaints[0].id);
        }
    }, [filteredComplaints]);

    // Memoize categories
    const categories = useMemo(() => {
        return [...new Set(complaints.map((c) => c.category))];
    }, [complaints]);

    // Memoize category counts
    const categoryCounts = useMemo(() => {
        const counts = {};
        complaints.forEach((c) => {
            counts[c.category] = (counts[c.category] || 0) + 1;
        });
        return counts;
    }, [complaints]);

    // Memoize all handlers
    const handleSearchChange = useCallback((e) => {
        setSearch(e.target.value);
    }, []);

    const handleCategoryChange = useCallback((e) => {
        setCategory(e.target.value);
        setShowFilters(false);
    }, []);

    const handleClearFilters = useCallback(() => {
        setSearch("");
        setCategory("");
        setFocusedId(null);
        searchInputRef.current?.focus();
    }, []);

    const handleRetryMap = useCallback(() => {
        mapKeyRef.current = Date.now();
        // Force a re-render by updating a state that triggers map remount
        setShowResultsList((prev) => prev);
    }, []);

    const handleComplaintClick = useCallback((complaintId) => {
        setFocusedId(complaintId);
        setShowResultsList(false);
    }, []);

    const handleFocusPrev = useCallback(() => {
        const currentIndex = filteredComplaints.findIndex(
            (c) => c.id === focusedId,
        );
        if (currentIndex > 0) {
            setFocusedId(filteredComplaints[currentIndex - 1].id);
        }
    }, [filteredComplaints, focusedId]);

    const handleFocusNext = useCallback(() => {
        const currentIndex = filteredComplaints.findIndex(
            (c) => c.id === focusedId,
        );
        if (currentIndex < filteredComplaints.length - 1) {
            setFocusedId(filteredComplaints[currentIndex + 1].id);
        }
    }, [filteredComplaints, focusedId]);

    const toggleResultsList = useCallback(() => {
        setShowResultsList((prev) => !prev);
    }, []);

    // Check if filters are active
    const hasActiveFilters = search || category;

    return (
        <div className="min-h-screen bg-[#0B1026]">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            {/* Enhanced Search & Filter Bar */}
            <div className="bg-[#0f142e] border-b border-white/10 sticky top-[64px] z-40">
                <div className="max-w-7xl mx-auto px-4 py-3">
                    {/* Main Search Row */}
                    <div className="flex items-center gap-2">
                        <div className="flex-1 relative">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Search complaints by title or description..."
                                value={search}
                                onChange={handleSearchChange}
                                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                            />
                            {search && (
                                <button
                                    onClick={() => setSearch("")}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                                >
                                    <FiX size={18} />
                                </button>
                            )}
                        </div>

                        {/* Category Filter Button  */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className="md:hidden px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors"
                        >
                            <FiFilter size={20} />
                        </button>

                        {/* Category Filter */}
                        <div className="hidden md:block relative min-w-[200px]">
                            <select
                                value={category}
                                onChange={handleCategoryChange}
                                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                            >
                                <option value="">
                                    All Categories ({complaints.length})
                                </option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat} ({categoryCounts[cat] || 0})
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                                <svg
                                    className="w-4 h-4 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                            </div>
                        </div>

                        {/* Clear Filters Button */}
                        {hasActiveFilters && (
                            <button
                                onClick={handleClearFilters}
                                className="px-4 py-2.5 rounded-lg bg-red-600/20 text-red-400 hover:bg-red-600/30 hover:text-red-300 transition-colors border border-red-600/30"
                            >
                                Clear
                            </button>
                        )}

                        {/* Results Toggle Button */}
                        {!loading &&
                            !responseError &&
                            filteredComplaints.length > 0 && (
                                <button
                                    onClick={toggleResultsList}
                                    className="px-4 py-2.5 rounded-lg bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 hover:text-blue-300 transition-colors border border-blue-600/30"
                                >
                                    <FiMapPin
                                        className="inline mr-2"
                                        size={16}
                                    />
                                    {filteredComplaints.length} Results
                                </button>
                            )}
                    </div>

                    {/* Mobile Category Filter Dropdown */}
                    {showFilters && (
                        <div className="mt-3 md:hidden">
                            <select
                                value={category}
                                onChange={handleCategoryChange}
                                className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white"
                            >
                                <option value="">
                                    All Categories ({complaints.length})
                                </option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat} ({categoryCounts[cat] || 0})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Active Filters & Results Info */}
                    {hasActiveFilters && !loading && (
                        <div className="flex flex-wrap items-center gap-2 mt-3">
                            {search && (
                                <span className="px-3 py-1 bg-blue-600/20 text-blue-400 rounded-full text-sm border border-blue-600/30">
                                    Search: "{search}"
                                </span>
                            )}
                            {category && (
                                <span className="px-3 py-1 bg-purple-600/20 text-purple-400 rounded-full text-sm border border-purple-600/30">
                                    Category: {category}
                                </span>
                            )}
                            <span className="text-sm text-gray-400 ml-auto">
                                Found {filteredComplaints.length} of{" "}
                                {complaints.length} complaints
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="relative">
                {/* Loading State */}
                {loading && (
                    <div className="absolute inset-0 bg-[#0B1026]/80 backdrop-blur-sm z-30 flex items-center justify-center">
                        <div className="text-white text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                            <p className="text-lg">
                                Loading complaints on map...
                            </p>
                            <p className="text-sm text-gray-400 mt-2">
                                Please wait
                            </p>
                        </div>
                    </div>
                )}

                {/* Error State */}
                {responseError && (
                    <div className="absolute inset-0 bg-[#0B1026]/80 backdrop-blur-sm z-30 flex items-center justify-center">
                        <div className="bg-red-600/10 border border-red-600/30 rounded-xl p-8 max-w-md text-center">
                            <FiAlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                            <p className="text-red-400 text-lg mb-2">
                                Error Loading Data
                            </p>
                            <p className="text-gray-400 mb-6">
                                {responseError}
                            </p>
                            <button
                                onClick={() =>
                                    fetchData(
                                        "http://localhost:3000/api/complaint/all",
                                        token,
                                    )
                                }
                                className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                )}

                {/* Map - Use key to force remount when needed */}
                <div
                    style={{ height: "calc(100vh - 180px)" }}
                    className="w-full relative"
                >
                    {!loading && !responseError && (
                        <MapContainer
                            key={mapKeyRef.current}
                            complaints={filteredComplaints}
                            focusId={focusedId}
                            onComplaintClick={handleComplaintClick}
                        />
                    )}
                </div>

                {/* Navigation Controls */}
                {!loading &&
                    !responseError &&
                    filteredComplaints.length > 0 &&
                    focusedId && (
                        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30 flex gap-2">
                            <button
                                onClick={handleFocusPrev}
                                disabled={
                                    filteredComplaints.findIndex(
                                        (c) => c.id === focusedId,
                                    ) === 0
                                }
                                className="px-4 py-2 bg-[#0f142e] border border-white/10 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#1a1f3a] transition-colors"
                            >
                                ← Previous
                            </button>
                            <button
                                onClick={handleFocusNext}
                                disabled={
                                    filteredComplaints.findIndex(
                                        (c) => c.id === focusedId,
                                    ) ===
                                    filteredComplaints.length - 1
                                }
                                className="px-4 py-2 bg-[#0f142e] border border-white/10 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#1a1f3a] transition-colors"
                            >
                                Next →
                            </button>
                        </div>
                    )}

                {/* Results Side Panel */}
                {showResultsList &&
                    !loading &&
                    !responseError &&
                    filteredComplaints.length > 0 && (
                        <div className="absolute top-4 right-4 z-30 w-80">
                            <div className="bg-[#0f142e] border border-white/10 rounded-xl shadow-2xl overflow-hidden">
                                <div className="p-3 bg-[#1a1f3a] border-b border-white/10 flex justify-between items-center">
                                    <h3 className="text-white font-semibold">
                                        Search Results (
                                        {filteredComplaints.length})
                                    </h3>
                                    <button
                                        onClick={toggleResultsList}
                                        className="text-gray-400 hover:text-white"
                                    >
                                        <FiX size={20} />
                                    </button>
                                </div>
                                <div className="max-h-96 overflow-y-auto">
                                    {filteredComplaints.map(
                                        (complaint, index) => (
                                            <button
                                                key={complaint.id}
                                                onClick={() =>
                                                    handleComplaintClick(
                                                        complaint.id,
                                                    )
                                                }
                                                className={`w-full text-left p-3 border-b border-white/5 hover:bg-white/5 transition-colors ${
                                                    focusedId === complaint.id
                                                        ? "bg-blue-600/20"
                                                        : ""
                                                }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div
                                                        className={`mt-1 ${
                                                            focusedId ===
                                                            complaint.id
                                                                ? "text-blue-400"
                                                                : "text-gray-400"
                                                        }`}
                                                    >
                                                        {index === 0
                                                            ? "⭐"
                                                            : "•"}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p
                                                            className={`text-sm font-medium ${
                                                                focusedId ===
                                                                complaint.id
                                                                    ? "text-blue-400"
                                                                    : "text-white"
                                                            }`}
                                                        >
                                                            {complaint.title}
                                                        </p>
                                                        <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                                                            {
                                                                complaint.description
                                                            }
                                                        </p>
                                                        <div className="flex items-center gap-2 mt-2">
                                                            <span className="px-2 py-0.5 bg-purple-600/20 text-purple-400 rounded-full text-xs">
                                                                {
                                                                    complaint.category
                                                                }
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </button>
                                        ),
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                {/* No Results Message */}
                {!loading &&
                    !responseError &&
                    complaints.length > 0 &&
                    filteredComplaints.length === 0 &&
                    hasActiveFilters && (
                        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-30">
                            <div className="bg-yellow-600/20 border border-yellow-600/30 rounded-lg px-6 py-3">
                                <p className="text-yellow-400">
                                    No complaints match your search criteria
                                </p>
                            </div>
                        </div>
                    )}
            </div>

            {/* Quick Stats Bar - Only show when not loading */}
            {!loading && !responseError && complaints.length > 0 && (
                <div className="fixed bottom-0 left-0 right-0 bg-[#0f142e] border-t border-white/10 py-2 px-4 z-40">
                    <div className="max-w-7xl mx-auto flex items-center justify-between text-sm">
                        <div className="flex items-center gap-4">
                            <span className="text-gray-400">
                                <span className="text-white font-semibold">
                                    {complaints.length}
                                </span>{" "}
                                Total Complaints
                            </span>
                            <span className="text-gray-400">
                                <span className="text-white font-semibold">
                                    {categories.length}
                                </span>{" "}
                                Categories
                            </span>
                        </div>
                        <button
                            onClick={handleRetryMap}
                            className="text-gray-400 hover:text-white transition-colors"
                        >
                            Refresh Map
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

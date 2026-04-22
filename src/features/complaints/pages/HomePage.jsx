import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CiShare2 } from "react-icons/ci";
import { FaPlus } from "react-icons/fa";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import useFetchData from "../../../hooks/DynamicFetchData.js";
import SkeletonLoader from "../../../shared/ui/SkeletonLoader";
import { timeAgo } from "../../../utils/timeAgo";
import Navbar from "../../../widgets/navigation/Navbar";
import Sidebar from "../ui/Homepage/FriendsSidebar";
import PostCard from "../ui/PostCard";

export default function HomePage() {
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result, loading, responseError } = useFetchData();

    const [page, setPage] = useState(1);
    const [allPosts, setAllPosts] = useState([]);
    const [hasMore, setHasMore] = useState(true);
    const [location, setLocation] = useState(null);
    const [locationLoading, setLocationLoading] = useState(true);

    const observerRef = useRef();


    useEffect(() => {
        if (!navigator.geolocation) {
            setLocation({ lat: 0, lng: 0 });
            setLocationLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLocation({
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                });
                setLocationLoading(false);
            },
            () => {
                setLocation({ lat: 0, lng: 0 });
                setLocationLoading(false);
            },
            { timeout: 10000 } 
        );
    }, []);

    useEffect(() => {
        if (!token) return;
        setAllPosts([]);
        setPage(1);
        setHasMore(true);
    }, [token]);

   
    useEffect(() => {
        if (!token || !location || !hasMore) return;

        fetchData({
            url: `${import.meta.env.VITE_API_BASE_URL}/api/post/feed?lat=${location.lat}&lng=${location.lng}&page=${page}`,
            token,
        });
    }, [token, location, page, hasMore, fetchData]);

    
    useEffect(() => {
        if (!result?.data) return;

        const incomingPosts = result.data;

        setAllPosts((prev) => {
            if (page === 1) return incomingPosts;

            const existingIds = new Set(prev.map((p) => p.complaint_id));

            const uniquePosts = incomingPosts.filter(
                (post) => !existingIds.has(post.complaint_id),
            );

            return [...prev, ...uniquePosts];
        });

        if (incomingPosts.length === 0) {
            setHasMore(false);
        }
    }, [result, page]);

 
    const lastPostRef = useCallback(
        (node) => {
            if (loading) return;
            if (observerRef.current) observerRef.current.disconnect();

            observerRef.current = new IntersectionObserver((entries) => {
                if (entries[0].isIntersecting && hasMore) {
                    setPage((prev) => prev + 1);
                }
            });

            if (node) observerRef.current.observe(node);
        },
        [loading, hasMore],
    );

    
    const handleShareIssue = useCallback(() => {
        navigate("/Submit");
    }, [navigate]);

    const handleSharePost = useCallback(async (complaintId) => {
        const url = `${window.location.origin}/complaint/${complaintId}`;
        try {
            await navigator.clipboard.writeText(url);
        } catch (error) {
            console.error("Failed to copy link:", error);
        }
    }, []);

    const handleVoteSuccess = useCallback((updatedData) => {
        setAllPosts((prev) =>
            prev.map((post) =>
                post.complaint_id === updatedData.complaint_id
                    ? { ...post, vote_count: updatedData.vote_count }
                    : post,
            ),
        );
    }, []);

    const handleDeleteSuccess = useCallback((deletedId) => {
        setAllPosts((prev) =>
            prev.filter((post) => post.complaint_id !== deletedId),
        );
    }, []);

    const handleReviewSuccess = useCallback((complaintId) => {
        setAllPosts((prev) =>
            prev.map((post) =>
                post.complaint_id === complaintId
                    ? { ...post, feedback_count: (post.feedback_count || 0) + 1 }
                    : post,
            ),
        );
    }, []);

    const handleLoadReviewCount = useCallback((complaintId, totalCount) => {
        setAllPosts((prev) =>
            prev.map((post) =>
                post.complaint_id === complaintId
                    ? { ...post, feedback_count: totalCount }
                    : post,
            ),
        );
    }, []);

    const statusPriority = useMemo(
        () => ({ Posted: 0, Noticed: 1, Declined: 2, Resolved: 3 }),
        [],
    );

    const sortedPosts = useMemo(() => {
        return [...allPosts].sort((a, b) => {
            const statusA = statusPriority[a.status] ?? Number.MAX_SAFE_INTEGER;
            const statusB = statusPriority[b.status] ?? Number.MAX_SAFE_INTEGER;

            if (statusA !== statusB) return statusA - statusB;

            return new Date(b.submission_date) - new Date(a.submission_date);
        });
    }, [allPosts, statusPriority]);

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <Navbar />
            <div className="flex flex-1">
                <Sidebar className="hidden md:block w-64 flex-shrink-0" />

                <main className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-6 lg:p-8">
                    <div className="flex justify-center items-center py-10">
                        <button
                            onClick={handleShareIssue}
                            className="
            flex items-center gap-2
            px-6 py-3
            text-sm font-semibold
            text-white
            bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9]
            rounded-xl
            shadow-md
            hover:scale-105 hover:shadow-indigo-300
            transition-all duration-300 ease-in-out
            active:scale-95
        "
                        >
                            <CiShare2 className="text-lg" />
                            Share New Issue
                        </button>
                    </div>

                    {responseError && (
                        <div className="text-center py-12 px-4">
                            <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-6 max-w-md mx-auto">
                                <p className="text-red-400 font-semibold mb-2">Failed to load feed</p>
                                <p className="text-gray-400 text-sm mb-4">{responseError}</p>
                                <button 
                                    onClick={() => window.location.reload()}
                                    className="px-4 py-2 bg-red-600/20 text-red-400 rounded-lg border border-red-500/50 hover:bg-red-600/30"
                                >
                                    Retry
                                </button>
                            </div>
                        </div>
                    )}

                    {!loading && !responseError && allPosts.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            {locationLoading ? (
                                <div className="flex flex-col items-center gap-3">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                                    <p>Getting your location...</p>
                                </div>
                            ) : (
                                <div>
                                    <p className="mb-2">No issues found nearby.</p>
                                    <p className="text-[10px] text-gray-500 mb-2">
                                        Coords: {location?.lat?.toFixed(4)}, {location?.lng?.toFixed(4)}
                                    </p>
                                    {location?.lat === 0 && location?.lng === 0 && (
                                        <p className="text-xs text-yellow-500/80">
                                            Note: Location is disabled. We're showing global results.
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {sortedPosts.map((complaint, index) => {
                        const isLast = index === sortedPosts.length - 1;

                        return (
                            <div
                                key={complaint.complaint_id}
                                ref={isLast ? lastPostRef : null}
                            >
                                <PostCard
                                    complaintId={complaint.complaint_id}
                                    userId={complaint.user_id}
                                    user={complaint.user_name || "Anonymous"}
                                    avatar={complaint.user_avatar}
                                    timeAgo={timeAgo(complaint.submission_date)}
                                    distance={
                                        complaint.distance_km
                                            ? `${complaint.distance_km.toFixed(
                                                  1,
                                              )} km`
                                            : "Nearby"
                                    }
                                    title={complaint.title}
                                    description={complaint.description}
                                    critical={complaint.priority === "High"}
                                    votes={
                                        Number.isFinite(complaint.vote_count)
                                            ? complaint.vote_count
                                            : 0
                                    }
                                    reviews={complaint.feedback_count || 0}
                                    status={complaint.status}
                                    hasImage={complaint.has_image}
                                    onVoteSuccess={handleVoteSuccess}
                                    onReviewSuccess={handleReviewSuccess}
                                    onLoadReviewCount={handleLoadReviewCount}
                                    showMenuOption={true}
                                    onDeleteSuccess={handleDeleteSuccess}
                                />
                            </div>
                        );
                    })}

                    {loading && (
                        <div className="space-y-6 w-full mt-6">
                            {[...Array(3)].map((_, i) => (
                                <SkeletonLoader key={`skeleton-${i}`} />
                            ))}
                        </div>
                    )}

                    {!hasMore && allPosts.length > 0 && (
                        <div className="text-center py-8 mt-8">
                            <h3 className="text-xl font-bold mb-2">
                                Load More
                            </h3>
                            <button
                                onClick={handleShareIssue}
                                className="px-6 py-2 border border-purple-400 text-purple-400 rounded-full"
                            >
                                Share New Issue
                            </button>
                        </div>
                    )}

                    <button
                        onClick={handleShareIssue}
                        className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-purple-600 rounded-full flex items-center justify-center shadow-lg"
                    >
                        <FaPlus className="text-2xl" />
                    </button>
                </main>
            </div>
        </div>
    );
}

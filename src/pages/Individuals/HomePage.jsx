import { useEffect, useState, useCallback } from "react";
import { FaPlus, FaShareAlt } from "react-icons/fa";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Layout/Homepage/FriendsSidebar";
import Navbar from "../../components/Layout/Navbar";
import PostCard from "../../components/Layout/PostCard";
import Vote from "../../features/complaints/FeedFeatures/Vote";
import useFetchData from "../../hooks/FetchData.js";

export default function HomePage() {
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result, loading, responseError } = useFetchData();

    const [page, setPage] = useState(1);
    const [allPosts, setAllPosts] = useState([]);
    const [hasMore, setHasMore] = useState(true);

    // Reset feed when token changes
    useEffect(() => {
        if (!token) return;
        setAllPosts([]);
        setPage(1);
        setHasMore(true);
    }, [token]);

    // Fetch feed data
    useEffect(() => {
        if (!token || !hasMore) return;

        fetchData(`http://localhost:3000/api/post/feed?page=${page}`, token);
    }, [token, page]);

    // Handle API response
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
    }, [result]);

    // Navigate to create complaint page
    const handleShareIssue = useCallback(() => {
        navigate("/create-complaint");
    }, [navigate]);

    // Copy complaint link to clipboard safely
    const handleSharePost = useCallback(async (complaintId) => {
        const url = `${window.location.origin}/complaint/${complaintId}`;
        try {
            await navigator.clipboard.writeText(url);
        } catch (error) {
            console.error("Failed to copy link:", error);
        }
    }, []);

    // Update vote count after successful vote
    const handleVoteSuccess = useCallback((updatedData) => {
        setAllPosts((prev) =>
            prev.map((post) =>
                post.complaint_id === updatedData.complaint_id
                    ? { ...post, vote_count: updatedData.vote_count }
                    : post,
            ),
        );
    }, []);

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <Navbar />

            <div className="flex flex-1">
                <Sidebar className="hidden md:block w-64 flex-shrink-0" />

                <main className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-6 lg:p-8">
                    {responseError && (
                        <div className="bg-red-900/20 border border-red-700 rounded-xl p-4 mb-6 text-center">
                            <p className="text-red-400">{responseError}</p>
                        </div>
                    )}

                    {!loading && allPosts.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            No issues found near you.
                        </div>
                    )}

                    {allPosts.map((complaint) => (
                        <PostCard
                            key={complaint.complaint_id}
                            complaintId={complaint.complaint_id} // ← ADD THIS LINE
                            user={complaint.user_name || "Anonymous"}
                            avatar={complaint.user_avatar}
                            timeAgo={new Date(
                                complaint.submission_date,
                            ).toLocaleString()}
                            distance={
                                complaint.distance_km
                                    ? `${complaint.distance_km.toFixed(1)} km`
                                    : "Nearby"
                            }
                            title={complaint.title}
                            description={complaint.description}
                            imageUrl={complaint.img_proof}
                            critical={complaint.priority === "High"}
                            votes={
                                Number.isFinite(complaint.vote_count)
                                    ? complaint.vote_count
                                    : 0
                            }
                            reviews={complaint.feedback_count || 0}
                            location={complaint.address || "Unknown"}
                            additionalActions={
                                <button
                                    onClick={() =>
                                        handleSharePost(complaint.complaint_id)
                                    }
                                    className="flex items-center gap-2 px-4 py-2 bg-[#1B1C4A] hover:bg-[#25267a] rounded-lg"
                                    disabled={loading}
                                >
                                    <FaShareAlt />
                                    Share
                                </button>
                            }
                            VoteComponent={() => (
                                <Vote
                                    complaintId={complaint.complaint_id}
                                    onVoteSuccess={handleVoteSuccess}
                                />
                            )}
                        />
                    ))}

                    {loading && (
                        <p className="text-center text-gray-400 py-6">
                            Loading issues...
                        </p>
                    )}

                    {hasMore && !loading && allPosts.length > 0 && (
                        <div className="text-center mt-6">
                            <button
                                onClick={() => setPage((prev) => prev + 1)}
                                className="px-6 py-3 bg-[#1B1C4A] hover:bg-[#25267a] rounded-full"
                                disabled={loading}
                            >
                                Load More
                            </button>
                        </div>
                    )}

                    {!hasMore && allPosts.length > 0 && (
                        <div className="text-center py-8 mt-8">
                            <h3 className="text-xl font-bold mb-2">
                                You've seen all issues 🚀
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
                        className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-purple-600 rounded-full flex items-center justify-center"
                    >
                        <FaPlus className="text-2xl" />
                    </button>
                </main>
            </div>
        </div>
    );
}

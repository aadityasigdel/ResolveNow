import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/Layout/Navbar";
import PostCard from "../../components/Layout/PostCard";
import Vote from "../../features/complaints/FeedFeatures/Vote";
import useFetchData from "../../hooks/FetchData";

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
    const feed = response?.data || [];

    // Fetch feed
    useEffect(() => {
        if (token && hasMore) {
            fetchData(`http://localhost:3000/api/getFeed?page=${page}`, token);
        }
    }, [token, page]);

    // Append new data
    useEffect(() => {
        if (feed?.length > 0) {
            setAllPosts((prev) => {
                const newPosts = feed.filter(
                    (f) => !prev.some((p) => p.complaint_id === f.complaint_id),
                );
                return [...prev, ...newPosts];
            });
        } else if (page > 1) {
            setHasMore(false);
        }
    }, [feed, page]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0b132b] to-[#020617]">
            {/* Sticky Navbar */}
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            <div className="pt-10 px-4 sm:px-6 lg:px-10">
                {/* Title */}
                <div className="max-w-5xl mx-auto mb-6">
                    <h1 className="text-white text-2xl font-semibold">
                        Trending Issues
                    </h1>
                    <div className="h-1 w-24 bg-blue-500 mt-2 rounded-full" />
                </div>

                {/* Posts */}
                <div className="max-w-3xl mx-auto">
                    {responseError && (
                        <p className="text-red-400 text-center mb-4">
                            {responseError}
                        </p>
                    )}

                    {allPosts.map((complaint, idx) => (
                        <PostCard
                            key={`${complaint.complaint_id}-${idx}`}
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
                            votes={complaint.vote_count || 0}
                            reviews={complaint.feedback_count || 0}
                            location={complaint.address || "Unknown"}
                            VoteComponent={() => (
                                <Vote
                                    complaintId={complaint.complaint_id}
                                    userId={token.userId}
                                    onVoteSuccess={(updatedData) => {
                                        setAllPosts((prev) =>
                                            prev.map((p) =>
                                                p.complaint_id ===
                                                updatedData.complaint_id
                                                    ? {
                                                          ...p,
                                                          vote_count:
                                                              updatedData.vote_count,
                                                      }
                                                    : p,
                                            ),
                                        );
                                    }}
                                />
                            )}
                        />
                    ))}

                    {/* Loading */}
                    {loading && (
                        <p className="text-gray-400 text-center mt-6">
                            Loading trending issues...
                        </p>
                    )}

                    {/* Load more */}
                    {hasMore && !loading && (
                        <div className="text-center mt-8">
                            <button
                                onClick={() => setPage((p) => p + 1)}
                                className="px-6 py-2 border border-blue-400 
                                rounded-full text-blue-400 
                                hover:bg-blue-400/10 transition"
                            >
                                Load more
                            </button>
                        </div>
                    )}

                    {!hasMore && (
                        <p className="text-gray-500 text-center mt-8">
                            No more trending issues 🚀
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

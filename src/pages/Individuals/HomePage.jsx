import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/Layout/Navbar";
import Sidebar from "../../components/Layout/Homepage/Sidebar";
import PostCard from "../../components/Layout/PostCard";
import Vote from "../../features/complaints/FeedFeatures/Vote";
import useFetchData from "../../hooks/FetchData";

export default function HomePage() {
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

    const user = useSelector((state) => state.auth.user);

    const feed = response?.data || [];

    // Fetch when page changes
    useEffect(() => {
        if (token && hasMore) {
            fetchData(`http://localhost:3000/api/getFeed?page=${page}`, token);
        }
    }, [token, page]);

    // Append new data, avoid duplicates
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
        <div className="flex flex-col min-h-screen bg-[#0B1026] text-white">
            <Navbar />

            <div className="flex flex-1">
                <Sidebar className="hidden md:block w-64 flex-shrink-0" />

                <main className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-6 lg:p-8">
                    {/* Share Box */}
                    <div className="bg-[#1B1C4A] p-4 md:p-6 rounded-2xl mb-8 shadow-lg">
                        <div className="flex justify-center">
                            <button className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-full">
                                Share Issue
                            </button>
                        </div>
                    </div>

                    {/* Errors */}
                    {responseError && (
                        <p className="text-red-500 text-center">
                            {responseError}
                        </p>
                    )}

                    {/* Posts */}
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
                                    userId={user?.user_id}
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
                        <p className="text-gray-400 text-center mt-4">
                            Loading more issues...
                        </p>
                    )}

                    {/* Load More */}
                    {hasMore && !loading && (
                        <div className="text-center mt-6">
                            <button
                                onClick={() => setPage((p) => p + 1)}
                                className="px-6 py-2 border border-purple-400 rounded-full text-purple-400 hover:bg-purple-400/10"
                            >
                                Load More
                            </button>
                        </div>
                    )}

                    {!hasMore && (
                        <p className="text-gray-500 text-center mt-6">
                            You reached the end 🚀
                        </p>
                    )}
                </main>
            </div>
        </div>
    );
}

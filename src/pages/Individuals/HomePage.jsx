import { useEffect, useState } from "react";
import { FaCamera, FaMapMarkerAlt, FaPlus, FaShareAlt } from "react-icons/fa";
import { MdPriorityHigh } from "react-icons/md";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Layout/Homepage/Sidebar";
import Navbar from "../../components/Layout/Navbar";
import PostCard from "../../components/Layout/PostCard";
import Vote from "../../features/complaints/FeedFeatures/Vote";
import useFetchData from "../../hooks/FetchData";

export default function HomePage() {
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);
    const user = useSelector((state) => state.auth.user);

    const {
        fetchData,
        result: response,
        loading,
        responseError,
    } = useFetchData();

    const [page, setPage] = useState(1);
    const [allPosts, setAllPosts] = useState([]);
    const [hasMore, setHasMore] = useState(true);

    // Fetch feed
    useEffect(() => {
        if (token && hasMore) {
            fetchData(`http://localhost:3000/api/getFeed?page=${page}`, token);
        }
    }, [token, page, hasMore]);

    // Append new data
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
    }, [response, page]);

    const handleShareIssue = () => {
        navigate("/create-complaint");
    };

    const handleSharePost = (complaint) => {
        const url = `${window.location.origin}/complaint/${complaint.complaint_id}`;
        navigator.clipboard.writeText(url);
        alert("Link copied!");
    };

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <Navbar />

            <div className="flex flex-1">
                <Sidebar className="hidden md:block w-64 flex-shrink-0" />

                <main className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-6 lg:p-8">
                    {/* Share box */}
                    <div className="bg-gradient-to-r from-[#1B1C4A] to-[#25267a] p-6 rounded-2xl mb-8 border border-[#3d3f99]">
                        <h2 className="text-2xl font-bold mb-2">
                            Report & Share Community Issues
                        </h2>
                        <p className="text-gray-300 mb-4">
                            Help make your community better.
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                            <div className="flex items-center gap-2">
                                <FaMapMarkerAlt className="text-blue-400" />
                                Location-based
                            </div>
                            <div className="flex items-center gap-2">
                                <FaCamera className="text-green-400" />
                                Photo evidence
                            </div>
                            <div className="flex items-center gap-2">
                                <MdPriorityHigh className="text-red-400" />
                                Priority tagging
                            </div>
                            <div className="flex items-center gap-2">
                                <FaShareAlt className="text-purple-400" />
                                Share easily
                            </div>
                        </div>
                    </div>

                    {/* Error */}
                    {responseError && (
                        <div className="bg-red-900/20 border border-red-700 rounded-xl p-4 mb-6 text-center">
                            <p className="text-red-400">{responseError}</p>
                        </div>
                    )}

                    {/* Posts */}
                    {allPosts.map((complaint) => (
                        <PostCard
                            key={complaint.complaint_id}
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
                            additionalActions={
                                <button
                                    onClick={() => handleSharePost(complaint)}
                                    className="flex items-center gap-2 px-4 py-2 bg-[#1B1C4A] hover:bg-[#25267a] rounded-lg"
                                >
                                    <FaShareAlt />
                                    Share
                                </button>
                            }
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
                        <p className="text-center text-gray-400 py-6">
                            Loading more issues...
                        </p>
                    )}

                    {/* Load more */}
                    {hasMore && !loading && (
                        <div className="text-center mt-6">
                            <button
                                onClick={() => setPage((p) => p + 1)}
                                className="px-6 py-3 bg-[#1B1C4A] hover:bg-[#25267a] rounded-full"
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

                    {/* Floating add button */}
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

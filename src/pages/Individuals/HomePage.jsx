import { useEffect } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/Layout/Navbar";
import Sidebar from "../../components/Layout/Homepage/Sidebar";
import PostCard from "../../components/Layout/PostCard";
import useFetchData from "../../hooks/FetchData";

export default function HomePage() {
    const token = useSelector((state) => state.auth.token);
    const { fetchData, result: feed, loading, responseError } = useFetchData();

    useEffect(() => {
        if (token) {
            fetchData("http://localhost:3000/api/getFeed", token);
        }
    }, [token]);

    return (
        <div className="flex flex-col min-h-screen bg-[#0B1026] text-white">
            <Navbar />

            <div className="flex flex-1">
                <Sidebar className="hidden md:block w-64 flex-shrink-0" />

                <main className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-6 lg:p-8">
                    {/* Share Box */}
                    <div className="bg-[#1B1C4A] p-4 md:p-6 rounded-2xl mb-8 shadow-lg">
                        <div className="flex flex-col md:flex-row justify-center items-center gap-3 md:items-center">
                            <button className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-full transition-colors duration-200 whitespace-nowrap">
                                Share Issue
                            </button>
                        </div>
                    </div>

                    {/* Dynamic Posts */}
                    {loading && (
                        <p className="text-gray-400">Loading issues...</p>
                    )}
                    {responseError && (
                        <p className="text-red-500">Error: {responseError}</p>
                    )}

                    {!loading && !responseError && feed.length === 0 && (
                        <p className="text-gray-400 text-center mt-4">
                            No issues to display
                        </p>
                    )}

                    {!loading &&
                        !responseError &&
                        feed.map((complaint) => (
                            <PostCard
                                key={complaint.complaint_id}
                                user={complaint.username}
                                avatar={complaint.avatar}
                                timeAgo={new Date(
                                    complaint.submission_date,
                                ).toLocaleString()}
                                distance={
                                    complaint.distance_km
                                        ? `${complaint.distance_km} km`
                                        : ""
                                }
                                title={complaint.title}
                                description={complaint.description}
                                imageUrl={complaint.img_proof}
                                critical={complaint.priority === "High"}
                                votes={complaint.vote_count}
                                reviews={complaint.feedback_count}
                                location={complaint.address}
                            />
                        ))}

                    {/* Additional Content Placeholder */}
                    <div className="mt-8 text-center">
                        <p className="text-gray-400">No more issues to show</p>
                        <button className="mt-3 px-5 py-2 text-purple-400 border border-purple-400/30 rounded-full hover:bg-purple-400/10 transition-colors">
                            Load More Issues
                        </button>
                    </div>
                </main>
            </div>
        </div>
    );
}

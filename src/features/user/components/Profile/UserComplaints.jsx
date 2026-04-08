import { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import PostCard from "../../../complaints/components/PostCard";
import useFetchData from "../../../../hooks/FetchData";
import { toast } from "react-hot-toast";
import { timeAgo } from "../../../../utils/timeAgo";

export default function UserComplaints({ userId }) {
    const token = useSelector((state) => state.auth.token);
    const { fetchData, result, loading, responseError } = useFetchData();
    const [page, setPage] = useState(1);
    const [complaints, setComplaints] = useState([]);

    useEffect(() => {
        if (token && userId) {
            fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/user/${userId}?page=${page}&limit=5`,
                token,
            );
        }
    }, [token, userId, page]);

    useEffect(() => {
        if (result?.complaints) {
            setComplaints(result.complaints);
        }
    }, [result]);

    const handleVoteSuccess = useCallback((updatedData) => {
        setComplaints((prev) =>
            prev.map((post) =>
                post.complaint_id === updatedData.complaint_id
                    ? { ...post, vote_count: updatedData.vote_count }
                    : post,
            ),
        );
    }, []);

    const handleDeleteSuccess = useCallback((deletedId) => {
        setComplaints((prev) =>
            prev.filter((post) => post.complaint_id !== deletedId),
        );
    }, []);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    if (loading)
        return <p className="text-gray-400">Loading your complaints...</p>;
    if (responseError)
        return <p className="text-gray-400">Unable to load complaints.</p>;
    if (!loading && complaints.length === 0)
        return (
            <div className="bg-[#14184B]/40 backdrop-blur-md rounded-2xl p-8 text-center border border-white/10">
                <p className="text-gray-400">
                    You haven't posted any complaints yet.
                </p>
            </div>
        );

    return (
        <div className="space-y-6">
            <h3 className="text-xl font-semibold px-2">My Complaints</h3>
            <div className="grid grid-cols-1 gap-6">
                {complaints.map((complaint) => (
                    <PostCard
                        key={complaint.complaint_id}
                        complaintId={complaint.complaint_id}
                        userId={complaint.user_id}
                        user={complaint.user_name || "You"}
                        avatar={complaint.user_avatar}
                        timeAgo={timeAgo(complaint.submission_date)}
                        title={complaint.title}
                        description={complaint.description}
                        critical={complaint.priority === "High"}
                        votes={complaint.vote_count || 0}
                        reviews={complaint.feedback_count || 0}
                        status={complaint.status}
                        hasImage={complaint.img_proof !== null}
                        onVoteSuccess={handleVoteSuccess}
                        showMenuOption={true}
                        onDeleteSuccess={handleDeleteSuccess}
                    />
                ))}
            </div>

            {result?.total > 0 && (
                <div className="mt-10 flex flex-col items-center gap-4 py-6 border-t border-white/5">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page === 1 || loading}
                            className="flex items-center gap-1 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-medium hover:bg-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>

                        <div className="flex items-center gap-1">
                            {Array.from(
                                { length: result?.totalPages || 1 },
                                (_, i) => i + 1,
                            ).map((p) => (
                                <button
                                    key={p}
                                    onClick={() => setPage(p)}
                                    className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all border ${
                                        p === page
                                            ? "bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9] border-transparent text-white shadow-lg"
                                            : "bg-white/5 border-white/10 text-gray-400 hover:border-indigo-500/50 hover:text-white"
                                    }`}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() =>
                                setPage((p) =>
                                    Math.min(result?.totalPages || 1, p + 1),
                                )
                            }
                            disabled={
                                page >= (result?.totalPages || 1) || loading
                            }
                            className="flex items-center gap-1 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm font-medium hover:bg-white/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest">
                        Page {page} of {result?.totalPages || 1}
                    </p>
                </div>
            )}
        </div>
    );
}

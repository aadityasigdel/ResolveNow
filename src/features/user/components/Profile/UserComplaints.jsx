import { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import PostCard from "../../../complaints/components/PostCard";
import useFetchData from "../../../../hooks/FetchData";
import { toast } from "react-hot-toast";
import { timeAgo } from "../../../../utils/timeAgo";

export default function UserComplaints({ userId }) {
    const token = useSelector((state) => state.auth.token);
    const { fetchData, result, loading, responseError } = useFetchData();
    const [complaints, setComplaints] = useState([]);

    useEffect(() => {
        if (token && userId) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/api/complaint/user/${userId}`, token);
        }
    }, [token, userId]);

    useEffect(() => {
        if (result?.data) {
            setComplaints(result.data);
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
            prev.filter((post) => post.complaint_id !== deletedId)
        );
    }, []);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    if (loading) return <p className="text-gray-400">Loading your complaints...</p>;
    if (responseError) return <p className="text-gray-400">Unable to load complaints.</p>;
    if (!loading && complaints.length === 0) return (
        <div className="bg-[#14184B]/40 backdrop-blur-md rounded-2xl p-8 text-center border border-white/10">
            <p className="text-gray-400">You haven't posted any complaints yet.</p>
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
        </div>
    );
}

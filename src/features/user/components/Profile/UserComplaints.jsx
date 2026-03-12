import { useEffect } from "react";
import { useSelector } from "react-redux";
import PostCard from "../../../complaints/components/PostCard";
import useFetchData from "../../../../hooks/FetchData";

export default function UserComplaints({ userId }) {
    const token = useSelector((state) => state.auth.token);
    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (token && userId) {
            fetchData(`http://localhost:3000/api/complaint/user/${userId}`, token);
        }
    }, [token, userId]);

    const complaints = result?.data || [];

    if (loading) return <p className="text-gray-400">Loading your complaints...</p>;
    if (responseError) return <p className="text-red-400">{responseError}</p>;
    if (complaints.length === 0) return (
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
                        user={complaint.user_name || "You"}
                        avatar={complaint.user_avatar}
                        timeAgo={new Date(complaint.submission_date).toLocaleString()}
                        title={complaint.title}
                        description={complaint.description}
                        critical={complaint.priority === "High"}
                        votes={complaint.vote_count || 0}
                        reviews={complaint.feedback_count || 0}
                        location={complaint.address || "Unknown"}
                        hasImage={complaint.img_proof !== null}
                        onVoteSuccess={() => {}} 
                        showMenuOption={true}
                    />
                ))}
            </div>
        </div>
    );
}

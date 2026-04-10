import { useEffect } from "react";
import { useSelector } from "react-redux";
import { FaThumbsUp } from "react-icons/fa";
import usePostData from "../../../hooks/PostData.js";

export default function Vote({ complaintId, onVoteSuccess }) {
    const token = useSelector((state) => state.auth.token);
    const { postData, result, loading: voteLoading } = usePostData();

    useEffect(() => {
        if (result && onVoteSuccess) {
            onVoteSuccess(result);
        }
    }, [result]);

    const handleVote = async () => {
        await postData(
            import.meta.env.VITE_API_BASE_URL + "/api/vote",
            { complaintId },
            token,
        );
    };

    return (
        <button
            onClick={handleVote}
            disabled={voteLoading}
            className="text-purple-400 font-bold gap-x-1 flex"
        >
            <FaThumbsUp /> {voteLoading ? "Voting..." : "Vote"}
        </button>
    );
}

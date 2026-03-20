import { useEffect } from "react";
import { useSelector } from "react-redux";
import usePostData from "../../../hooks/PostData.js";

export default function Vote({ complaintId, onVoteSuccess }) {
    const token = useSelector((state) => state.auth.token);
    const { postData, result, loading } = usePostData();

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
            disabled={loading}
            className="text-purple-400 font-bold"
        >
            👍 {loading ? "Voting..." : "Vote"}
        </button>
    );
}

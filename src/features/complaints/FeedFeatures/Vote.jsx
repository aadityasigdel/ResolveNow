import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import usePostData from "../../../hooks/PostData";

export default function Vote({ complaintId, onVoteSuccess }) {
    const token = useSelector((state) => state.auth.token);
    const { postData, result, loading } = usePostData();
    const [voted, setVoted] = useState(false);

    useEffect(() => {
        if (result && onVoteSuccess) {
            onVoteSuccess(result);
        }
    }, [result, onVoteSuccess]);

    const handleVote = async () => {
        if (!voted) {
            await postData(
                "http://localhost:3000/api/vote",
                { complaintId },
                token,
            );
            setVoted(true);
        }
    };

    return (
        <button
            onClick={handleVote}
            disabled={loading || voted}
            className="flex items-center gap-1 text-purple-400 font-medium hover:text-purple-500 transition-colors"
        >
            👍 {loading ? "Voting..." : voted ? "Voted" : "Vote"}
        </button>
    );
}

import FriendRequestCard from "./FriendRequestCard";
import usePostData from "../../../../hooks/PostData.js";
import { useSelector } from "react-redux";

import { useEffect } from "react";

export default function FriendRequests({ requests, onRespond }) {
    const token = useSelector((state) => state.auth.token);
    const acceptApi = usePostData();
    const declineApi = usePostData();

    const acceptRequest = (senderId) => {
        acceptApi.postData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/accept",
            { senderId },
            token,
        );
    };

    const declineRequest = (senderId) => {
        declineApi.postData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/decline",
            { senderId },
            token,
        );
    };

    useEffect(() => {
        if (acceptApi.result?.success && typeof onRespond === "function")
            onRespond();
    }, [acceptApi.result]);

    useEffect(() => {
        if (declineApi.result?.success && typeof onRespond === "function")
            onRespond();
    }, [declineApi.result]);

    if (!requests.length)
        return <div className="text-white">No pending requests</div>;

    return (
        <div className="space-y-4">
            {requests.map((req) => (
                <FriendRequestCard
                    key={req.user_id}
                    request={req}
                    onAccept={acceptRequest}
                    onDecline={declineRequest}
                />
            ))}
        </div>
    );
}

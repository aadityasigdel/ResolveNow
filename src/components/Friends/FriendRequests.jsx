import FriendRequestCard from "./FriendRequestCard";
import usePostData from "../../hooks/PostData";
import { useSelector } from "react-redux";

export default function FriendRequests({ requests }) {
    const token = useSelector((state) => state.auth.token);
    const acceptApi = usePostData();
    const declineApi = usePostData();

    const acceptRequest = (senderId) => {
        acceptApi.postData(
            "http://localhost:3000/api/friend/accept",
            { senderId },
            token,
        );
    };

    const declineRequest = (senderId) => {
        declineApi.postData(
            "http://localhost:3000/api/friend/decline",
            { senderId },
            token,
        );
    };

    if (!requests.length) {
        return <div className="text-white">No pending requests</div>;
    }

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

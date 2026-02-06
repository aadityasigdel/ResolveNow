import { FaUserClock } from "react-icons/fa";
import FriendRequestCard from "./FriendRequestCard";

export default function FriendRequests({ requests }) {
    return (
        <div className="bg-white/5 rounded-2xl border border-white/10 p-5">
            <h2 className="text-white text-xl font-semibold flex items-center gap-2 mb-6">
                <FaUserClock className="text-purple-400" />
                Friend Requests ({requests.length})
            </h2>

            <div className="space-y-4">
                {requests.map((r) => (
                    <FriendRequestCard key={r.user_id} request={r} />
                ))}
            </div>
        </div>
    );
}

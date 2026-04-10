import { FaCheck, FaTimes } from "react-icons/fa";

export default function FriendRequestCard({ request, onAccept, onDecline }) {
    return (
        <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="flex items-center gap-3 mb-4">
                <img
                    src={
                        request.has_avatar
                            ? `${import.meta.env.VITE_API_BASE_URL}/api/user/${request.user_id}/avatar`
                            : "/default-avatar.png"
                    }
                    alt={`${request.name} avatar`}
                    className="w-12 h-12 rounded-full object-cover border border-white/10"
                    onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "/default-avatar.png";
                    }}
                />
                <div>
                    <h3 className="text-white font-medium">{request.name}</h3>
                    <p className="text-white/60 text-sm">{request.email}</p>
                </div>
            </div>

            <div className="flex gap-2">
                <button
                    onClick={() => onAccept(request.user_id)}
                    className="flex-1 py-2 bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2"
                >
                    <FaCheck /> Accept
                </button>

                <button
                    onClick={() => onDecline(request.user_id)}
                    className="flex-1 py-2 bg-white/10 text-white rounded-lg flex items-center justify-center gap-2"
                >
                    <FaTimes /> Decline
                </button>
            </div>
        </div>
    );
}

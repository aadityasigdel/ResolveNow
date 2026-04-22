import { useState } from "react";
import { FaCheck, FaTimes } from "react-icons/fa";
import FriendActionConfirmModal from "./FriendActionConfirmModal";

export default function FriendRequestCard({ request, onAccept, onDecline }) {
    const [showAcceptConfirm, setShowAcceptConfirm] = useState(false);
    const [showDeclineConfirm, setShowDeclineConfirm] = useState(false);

    const handleAccept = () => {
        setShowAcceptConfirm(true);
    };

    const handleConfirmAccept = () => {
        onAccept(request.user_id);
        setShowAcceptConfirm(false);
    };

    const handleDecline = () => {
        setShowDeclineConfirm(true);
    };

    const handleConfirmDecline = () => {
        onDecline(request.user_id);
        setShowDeclineConfirm(false);
    };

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
                    onClick={handleAccept}
                    className="flex-1 py-2 bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9] text-white rounded-lg flex items-center justify-center gap-2"
                >
                    <FaCheck /> Accept
                </button>

                <button
                    onClick={handleDecline}
                    className="flex-1 py-2 bg-red-500 text-white rounded-lg flex items-center justify-center gap-2"
                >
                    <FaTimes /> Decline
                </button>
            </div>

            <FriendActionConfirmModal
                isOpen={showAcceptConfirm}
                title="Accept Friend Request"
                message={`Accept friend request from ${request.name || "this user"}?`}
                confirmText="Accept"
                onClose={() => setShowAcceptConfirm(false)}
                onConfirm={handleConfirmAccept}
            />

            <FriendActionConfirmModal
                isOpen={showDeclineConfirm}
                title="Decline Friend Request"
                message={`Decline friend request from ${request.name || "this user"}?`}
                confirmText="Decline"
                onClose={() => setShowDeclineConfirm(false)}
                onConfirm={handleConfirmDecline}
                danger
            />
        </div>
    );
}

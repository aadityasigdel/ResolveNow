import { useNavigate } from "react-router-dom";
import FriendCard from "./FriendCard";

export default function FriendsList({ friends, onRemove, removingUserId, removeLoading }) {
    const navigate = useNavigate();

    if (!Array.isArray(friends) || friends.length === 0) {
        return (
            <div className="empty-state px-4 bg-recessed border border-border rounded-xl">
                <p className="text-secondary mb-4">No friends yet.</p>
                <button
                    type="button"
                    onClick={() => navigate("/chat")}
                    className="btn btn-primary px-5 py-2.5 text-base"
                >
                    Go to Chat
                </button>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {friends.map((f) => (
                <FriendCard 
                    key={f.user_id} 
                    friend={f} 
                    onRemove={onRemove}
                    isRemoving={removingUserId === f.user_id}
                    removeLoading={removeLoading}
                />
            ))}
        </div>
    );
}

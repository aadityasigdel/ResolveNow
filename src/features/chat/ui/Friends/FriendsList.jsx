import { useNavigate } from "react-router-dom";
import FriendCard from "./FriendCard";

export default function FriendsList({ friends, onRemove, removingUserId, removeLoading }) {
    const navigate = useNavigate();

    if (!Array.isArray(friends) || friends.length === 0) {
        return (
            <div className="text-center py-10 px-4 bg-white/5 border border-white/10 rounded-xl">
                <p className="text-white/70 mb-4">No friends yet.</p>
                <button
                    type="button"
                    onClick={() => navigate("/chat")}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-500 transition-colors"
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

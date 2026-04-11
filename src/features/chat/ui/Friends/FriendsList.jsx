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
                    className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9] text-white text-base font-medium hover:opacity-90 transition-all"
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

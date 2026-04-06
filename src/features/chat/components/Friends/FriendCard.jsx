import { Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function FriendCard({ friend, onRemove, isRemoving, removeLoading }) {
    const navigate = useNavigate();
    console.log(friend);
    
    const handleRemove = (e) => {
        e.stopPropagation();
        if (onRemove) {
            onRemove(friend.user_id);
        }
    };

    return (
        <div onClick={() => navigate(`/chat`)} className="bg-white/5 rounded-xl p-4 border border-white/10 hover:bg-white/10">
            <div  className="flex items-center justify-between mb-3">
                <div  className="flex items-center gap-3">
                    <img
                        src={
                            friend.has_avatar
                                ? `${import.meta.env.VITE_API_BASE_URL}/api/user/${friend.user_id}/avatar`
                                : "/default-avatar.png"
                        }
                        alt={`${friend.name} avatar`}
                        className="w-14 h-14 rounded-full object-cover border border-white/10"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/default-avatar.png";
                        }}
                    />

                    <div >
                        <h3 className="text-white font-medium">
                            {friend.name}
                        </h3>
                        <h1 className="text-white font-light text-sm">
                            {friend.email}
                        </h1>
                    </div>
                </div>
            </div>

            <div className="flex justify-between items-center gap-2">
                <button className="text-blue-400 text-sm hover:text-blue-300">Message</button>
                <button 
                    onClick={handleRemove}
                    disabled={removeLoading && isRemoving}
                    className="disabled:opacity-50 disabled:cursor-not-allowed text-red-400 text-sm hover:text-red-300 flex items-center gap-1"
                >
                    <Trash2 size={16} />
                    {removeLoading && isRemoving ? "Removing..." : "Remove"}
                </button>
            </div>
        </div>
    );
}

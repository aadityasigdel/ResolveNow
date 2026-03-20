import { FaEllipsisH } from "react-icons/fa";

export default function FriendCard({ friend }) {
    console.log(friend);
    return (
        <div className="bg-white/5 rounded-xl p-4 border border-white/10 hover:bg-white/10">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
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

                    <div>
                        <h3 className="text-white font-medium">
                            {friend.name}
                        </h3>
                        <p className="text-white/60 text-sm">
                            {friend.mutualFriends || 0} mutual friends
                        </p>
                    </div>
                </div>
                <button className="p-2 text-white/70">
                    <FaEllipsisH />
                </button>
            </div>

            <div className="flex justify-between">
                <span className="text-xs text-white/60">{friend.status}</span>
                <button className="text-blue-400 text-sm">Message</button>
            </div>
        </div>
    );
}

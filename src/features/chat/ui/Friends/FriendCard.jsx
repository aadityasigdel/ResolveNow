import { MoreVertical, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FriendActionConfirmModal from "./FriendActionConfirmModal";

export default function FriendCard({ friend, onRemove, isRemoving, removeLoading }) {
    const navigate = useNavigate();
    const [openMenu, setOpenMenu] = useState(false);
    const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);

    const handleOpenChat = () => {
        navigate("/chat");
    };
    
    const handleRemove = (e) => {
        e.stopPropagation();

        setShowRemoveConfirm(true);
        setOpenMenu(false);
    };

    const handleConfirmRemove = () => {
        if (onRemove) {
            onRemove(friend.user_id);
        }

        setShowRemoveConfirm(false);
    };

    const handleMenuClick = (e) => {
        e.stopPropagation();
        setOpenMenu(!openMenu);
    };

    const handleOpenProfile = (e) => {
        e.stopPropagation();
        navigate(`/user/${friend.user_id}`);
    };

    return (
        <div
            className="bg-white/5 rounded-xl p-4 border border-white/10 hover:bg-white/10 relative group cursor-pointer"
            onClick={handleOpenChat}
        >
            <div  className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3 flex-1">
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
                        <button
                            type="button"
                            onClick={handleOpenProfile}
                            className="text-white font-medium hover:text-blue-300 transition-colors"
                        >
                            {friend.name}
                        </button>
                        <h1 className="text-white font-light text-sm">
                            {friend.email}
                        </h1>
                    </div>
                </div>

                <div className="relative">
                    <button 
                        onClick={handleMenuClick}
                        className="text-white/70 hover:text-white p-1 hover:bg-white/10 rounded transition-all"
                    >
                        <MoreVertical size={20} />
                    </button>

                    {openMenu && (
                        <div className="absolute right-0 top-8 bg-[#0F172A] border border-white/10 rounded-lg shadow-xl z-50 min-w-max">
                            <button 
                                onClick={handleRemove}
                                disabled={removeLoading && isRemoving}
                                className="w-full disabled:opacity-50 disabled:cursor-not-allowed text-red-400 hover:text-red-300 hover:bg-red-400/10 text-base px-5 py-2.5 flex items-center gap-2.5 whitespace-nowrap rounded-lg transition-colors"
                            >
                                <Trash2 size={18} />
                                {removeLoading && isRemoving ? "Removing..." : "Remove"}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-start">
                <button
                    className="text-blue-400 text-sm hover:text-blue-300 cursor-pointer"
                    onClick={(e) => {
                        e.stopPropagation();
                        navigate("/chat");
                    }}
                >
                    Message
                </button>
            </div>

            <FriendActionConfirmModal
                isOpen={showRemoveConfirm}
                title="Remove Friend"
                message={`Remove ${friend.name || "this friend"} from your friends list?`}
                confirmText="Remove"
                onClose={() => setShowRemoveConfirm(false)}
                onConfirm={handleConfirmRemove}
                loading={removeLoading && isRemoving}
                danger
            />
        </div>
    );
}

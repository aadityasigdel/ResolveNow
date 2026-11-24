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
            className="bg-control rounded-xl p-4 border border-border hover:bg-control-hover relative group cursor-pointer transition-colors"
            onClick={handleOpenChat}
        >
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3 flex-1">
                    <img
                        src={
                            friend.has_avatar
                                ? `${import.meta.env.VITE_API_BASE_URL}/api/user/${friend.user_id}/avatar`
                                : "/default-avatar.png"
                        }
                        alt={`${friend.name} avatar`}
                        className="w-14 h-14 rounded-full object-cover border border-border"
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/default-avatar.png";
                        }}
                    />

                    <div>
                        <button
                            type="button"
                            onClick={handleOpenProfile}
                            className="text-primary font-medium hover:text-link transition-colors cursor-pointer"
                        >
                            {friend.name}
                        </button>
                        <p className="text-secondary text-sm">
                            {friend.email}
                        </p>
                    </div>
                </div>

                <div className="relative">
                    <button
                        onClick={handleMenuClick}
                        className="icon-button"
                    >
                        <MoreVertical size={20} />
                    </button>

                    {openMenu && (
                        <div className="menu-panel top-8 min-w-max">
                            <button
                                onClick={handleRemove}
                                disabled={removeLoading && isRemoving}
                                className="menu-item text-status-danger-text hover:bg-status-danger whitespace-nowrap"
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
                    className="text-link text-sm hover:underline cursor-pointer"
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

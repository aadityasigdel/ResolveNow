import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FriendActionConfirmModal from "./FriendActionConfirmModal";

export default function SearchResults({
    loading,
    results,
    onAddFriend,
    addingUserId,
    requestLoading,
}) {
    const navigate = useNavigate();
    const [pendingAddUser, setPendingAddUser] = useState(null);

    const handleConfirmAdd = () => {
        if (!pendingAddUser) return;

        onAddFriend(pendingAddUser.user_id);
        setPendingAddUser(null);
    };

    return (
        <div className="panel p-5">
            <h2 className="section-title mb-4">
                Search Results ({results?.length || 0})
            </h2>

            {loading ? (
                <div className="text-secondary">Searching users...</div>
            ) : !Array.isArray(results) ? (
                <div className="form-error">Error: Invalid search results format</div>
            ) : results.length === 0 ? (
                <div className="text-secondary">No users found</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {results.map((user) => {
                        if (!user?.user_id) {
                            console.warn("Invalid user object:", user);
                            return null;
                        }

                        const handleAddFriend = () => {
                            setPendingAddUser(user);
                        };

                        const isAdding =
                            requestLoading && addingUserId === user.user_id;

                        return (
                            <div
                                key={user.user_id}
                                className="bg-control rounded-xl p-4 border border-border flex items-center justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <img
                                        src={
                                            user.has_avatar
                                                ? `${import.meta.env.VITE_API_BASE_URL}/api/user/${user.user_id}/avatar`
                                                : "/default-avatar.png"
                                        }
                                        className="w-14 h-14 rounded-full object-cover border border-border"
                                        alt={user.name || "User"}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "/default-avatar.png";
                                        }}
                                    />
                                    <div>
                                        <button
                                            type="button"
                                            onClick={() => navigate(`/user/${user.user_id}`)}
                                            className="text-primary font-medium hover:text-link transition-colors cursor-pointer"
                                        >
                                            {user.name || "Unknown"}
                                        </button>
                                        <p className="text-secondary text-sm">
                                            {user.email || "No email"}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    disabled={requestLoading}
                                    onClick={handleAddFriend}
                                    className="btn btn-primary px-7 py-3"
                                >
                                    {isAdding ? "Sending..." : "Add"}
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            <FriendActionConfirmModal
                isOpen={Boolean(pendingAddUser)}
                title="Send Friend Request"
                message={`Send a friend request to ${pendingAddUser?.name || "this user"}?`}
                confirmText="Send Request"
                onClose={() => setPendingAddUser(null)}
                onConfirm={handleConfirmAdd}
                loading={requestLoading}
            />
        </div>
    );
}

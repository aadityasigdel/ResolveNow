import { useNavigate } from "react-router-dom";

export default function SearchResults({
    loading,
    results,
    onAddFriend,
    addingUserId,
    requestLoading,
    requestResult,
    requestError,
}) {
    const navigate = useNavigate();

    return (
        <div className="bg-white/5 rounded-2xl border border-white/10 p-5">
            <h2 className="text-white text-lg font-semibold mb-4">
                Search Results ({results?.length || 0})
            </h2>

            {loading ? (
                <div className="text-white/60">Searching users...</div>
            ) : !Array.isArray(results) ? (
                <div className="text-red-400">Error: Invalid search results format</div>
            ) : results.length === 0 ? (
                <div className="text-white/60">No users found</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {results.map((user) => {
                        if (!user?.user_id) {
                            console.warn("Invalid user object:", user);
                            return null;
                        }

                        const isAdding =
                            requestLoading && addingUserId === user.user_id;

                        return (
                            <div
                                key={user.user_id}
                                className="bg-white/10 rounded-xl p-4 border border-white/10 flex items-center justify-between"
                            >
                                <div className="flex items-center gap-3">
                                    <img
                                        src={
                                            user.has_avatar
                                                ? `${import.meta.env.VITE_API_BASE_URL}/api/user/${user.user_id}/avatar`
                                                : "/default-avatar.png"
                                        }
                                        className="w-14 h-14 rounded-full object-cover border border-white/10"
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
                                            className="text-white font-medium hover:text-blue-300 transition-colors"
                                        >
                                            {user.name || "Unknown"}
                                        </button>
                                        <p className="text-white/60 text-sm">
                                            {user.email || "No email"}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    disabled={requestLoading}
                                    onClick={() => onAddFriend(user.user_id)}
                                    className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-sm hover:bg-blue-500 disabled:opacity-50"
                                >
                                    {isAdding ? "Sending..." : "Add"}
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {requestResult?.success && (
                <p className="text-green-400 mt-4">Request sent successfully</p>
            )}

            {requestError && (
                <p className="text-red-400 mt-4">{requestError}</p>
            )}
        </div>
    );
}

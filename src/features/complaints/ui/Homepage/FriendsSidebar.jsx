import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import useFetchData from "../../../../hooks/FetchData.js";
export default function FriendsSidebar() {
    const token = useSelector((state) => state.auth.token);
    const {
        fetchData,
        result: response,
        loading,
        responseError,
    } = useFetchData();

    const navigate = useNavigate();

    useEffect(() => {
        if (token) {
            fetchData(import.meta.env.VITE_API_BASE_URL + "/api/friend/list", token);
        }
    }, [token]);

    const friends = response?.data || [];

    return (
        <aside className="hidden md:flex flex-col w-72 bg-[#14184B] border-r border-[#1f246b]">
            <div className="sticky top-0 bg-[#14184B] p-4 border-b border-[#1f246b] z-10">
                <h2 className="text-white font-semibold text-lg">Friends</h2>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {loading && (
                    <p className="text-gray-400 text-sm text-center mt-4">
                        Loading...
                    </p>
                )}

                {responseError && (
                    <p className="text-red-400 text-sm text-center mt-4">
                        {responseError}
                    </p>
                )}

                {friends.map((friend) => (
                    <div
                        key={friend.user_id}
                        onClick={() => navigate(`/chat`)}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#1f246b] cursor-pointer transition"
                    >
                        <img
                            src={
                                friend.has_avatar
                                    ? `${import.meta.env.VITE_API_BASE_URL}/api/user/${friend.user_id}/avatar`
                                    : "/default-avatar.png"
                            }
                            alt={`${friend.name} avatar`}
                            className="w-14 h-14 rounded-full object-cover"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "/default-avatar.png";
                            }}
                        />
                        <div className="flex flex-col">
                            <p className="text-white text-sm font-medium">
                                {friend.name}
                            </p>
                            <p className="text-gray-400 text-xs truncate max-w-[160px]">
                                {friend.email}
                            </p>
                        </div>
                    </div>
                ))}

                {!loading && friends.length === 0 && (
                    <div className="text-center mt-4 space-y-3">
                        <p className="text-gray-400 text-sm">
                            No friends found
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate("/chat")}
                            className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9] text-white text-sm font-medium hover:opacity-90 transition-all"
                        >
                            Go to Chat
                        </button>
                    </div>
                )}
            </div>
        </aside>
    );
}

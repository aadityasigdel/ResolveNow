import { useEffect } from "react";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData";

export default function Sidebar() {
    const token = useSelector((state) => state.auth.token);
    const {
        fetchData,
        result: friends,
        loading,
        responseError,
    } = useFetchData();

    useEffect(() => {
        if (token) {
            fetchData("http://localhost:3000/api/friend/list", token);
        }
    }, [token]);

    return (
        <aside className="hidden md:flex flex-col w-72 bg-[#14184B] border-r border-[#1f246b]">
            {/* Header */}
            <div className="sticky top-0 bg-[#14184B] p-4 border-b border-[#1f246b] z-10">
                <h2 className="text-white font-semibold text-lg">Friends</h2>
            </div>

            {/* Content */}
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

                {friends?.map((friend) => (
                    <div
                        key={friend.user_id}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#1f246b] cursor-pointer transition"
                    >
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {friend.name?.charAt(0)}
                        </div>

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

                {!loading && friends?.length === 0 && (
                    <p className="text-gray-400 text-sm text-center mt-4">
                        No friends found
                    </p>
                )}
            </div>
        </aside>
    );
}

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
        <aside className="hidden md:block w-64 bg-[#14184B] p-4 mt-1 ">
            <h2 className="text-white mb-4">Friends</h2>

            {loading && <p className="text-gray-400 text-sm">Loading...</p>}

            {responseError && (
                <p className="text-red-500 text-sm">{responseError}</p>
            )}

            {friends?.map((friend) => (
                <div
                    key={friend.user_id}
                    className="flex items-center gap-3 mb-3"
                >
                    <div className="w-10 h-10 bg-gray-400 rounded-full flex items-center justify-center text-white font-semibold">
                        {friend.name?.charAt(0)}
                    </div>
                    <div>
                        <p className="text-white text-sm">{friend.name}</p>
                        <p className="text-gray-400 text-xs">{friend.email}</p>
                    </div>
                </div>
            ))}

            {!loading && friends?.length === 0 && (
                <p className="text-gray-400 text-sm">No friends found</p>
            )}
        </aside>
    );
}

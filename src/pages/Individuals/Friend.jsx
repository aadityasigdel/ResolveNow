import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/layout/Navbar";
import FriendsHeader from "../../features/chat/components/Friends/FriendsHeader";
import FriendsList from "../../features/chat/components/Friends/FriendsList";
import FriendRequests from "../../features/chat/components/Friends/FriendRequests";
import SearchResults from "../../features/chat/components/Friends/SearchResults";
import useFetchData from "../../hooks/FetchData.js";
import usePostData from "../../hooks/PostData.js";

export default function Friends() {
    const token = useSelector((state) => state.auth.token);
    const myId = useSelector((state) => state.auth.user?.user_id);

    const friendsApi = useFetchData();
    const pendingApi = useFetchData();
    const searchUsersApi = useFetchData();
    const requestApi = usePostData();

    const [searchQuery, setSearchQuery] = useState("");

    // Load friends + pending
    useEffect(() => {
        if (token) {
            friendsApi.fetchData(
                import.meta.env.VITE_API_BASE_URL + "/api/friend/list",
                token,
            );
            pendingApi.fetchData(
                import.meta.env.VITE_API_BASE_URL + "/api/friend/pending",
                token,
            );
        }
    }, [token]);
    const refreshFriends = () => {
        friendsApi.fetchData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/list",
            token,
        );
    };

    const refreshPending = () => {
        pendingApi.fetchData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/pending",
            token,
        );
    };

    // Search users (debounced)
    useEffect(() => {
        if (searchQuery.length < 2 || !token) return;

        const timeout = setTimeout(() => {
            searchUsersApi.fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/api/friend/search?q=${searchQuery}`,
                token,
            );
        }, 400);

        return () => clearTimeout(timeout);
    }, [searchQuery]);

    // Refresh pending after sending request
    useEffect(() => {
        if (requestApi.result?.success) {
            pendingApi.fetchData(
                import.meta.env.VITE_API_BASE_URL + "/api/friend/pending",
                token,
            );
        }
    }, [requestApi.result]);

    const friendsList = Array.isArray(friendsApi.result)
        ? friendsApi.result
        : friendsApi.result?.data || [];

    const pendingList = Array.isArray(pendingApi.result)
        ? pendingApi.result
        : pendingApi.result?.data || [];

    const pendingIds = pendingList.map((p) => p.sender_id);

    const searchResults = (
        Array.isArray(searchUsersApi.result)
            ? searchUsersApi.result
            : searchUsersApi.result?.data || []
    ).filter((u) => u.user_id !== myId && !pendingIds.includes(u.user_id));

    const sendFriendRequest = (receiverId) => {
        requestApi.postData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/request",
            { receiverId },
            token,
        );
    };

    return (
        <div className="flex-1 bg-gradient-to-b from-[#0F172A] to-[#0B1120] min-h-screen">
            <Navbar />

            <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
                <FriendsHeader
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                />

                {searchQuery.length >= 2 && (
                    <SearchResults
                        loading={searchUsersApi.loading}
                        results={searchResults}
                        onAddFriend={sendFriendRequest}
                        requestLoading={requestApi.loading}
                        requestResult={requestApi.result}
                        requestError={requestApi.responseError}
                    />
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-[#14184B]/50  rounded-2xl border border-white/10 p-5">
                        {friendsApi.loading ? (
                            <div className="text-white">Loading friends...</div>
                        ) : (
                            <FriendsList
                                friends={friendsList}
                                onRespond={() => {
                                    refreshPending();
                                    refreshFriends();
                                }}
                            />
                        )}
                    </div>

                    {pendingApi.loading ? (
                        <div className="text-white">Loading requests...</div>
                    ) : (
                        <FriendRequests
                            requests={pendingList}
                            onRespond={() => {
                                refreshPending();
                                refreshFriends();
                            }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

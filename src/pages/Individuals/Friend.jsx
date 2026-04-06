import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/layout/Navbar.jsx";
import FriendRequests from "../../features/chat/components/Friends/FriendRequests";
import FriendsHeader from "../../features/chat/components/Friends/FriendsHeader";
import FriendsList from "../../features/chat/components/Friends/FriendsList";
import SearchResults from "../../features/chat/components/Friends/SearchResults";
import useFetchData from "../../hooks/FetchData.js";
import usePostData from "../../hooks/PostData.js";

export default function Friends() {
    const token = useSelector((state) => state.auth.token);
    const myId = useSelector((state) => state.auth.user?.user_id);
    const [searchQuery, setSearchQuery] = useState("");
    const friendsApi = useFetchData();
    const pendingApi = useFetchData();
    const sentApi = useFetchData();
    const searchUsersApi = useFetchData();
    const requestApi = usePostData();
    const removeApi = usePostData();

    const [addingUserId, setAddingUserId] = useState(null);
    const [removingUserId, setRemovingUserId] = useState(null);

    // Load friends + pending + sent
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
            sentApi.fetchData(
                import.meta.env.VITE_API_BASE_URL + "/api/friend/sent",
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

    const refreshSent = () => {
        sentApi.fetchData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/sent",
            token,
        );
    };

    // Search users (debounced)
    useEffect(() => {
        if (searchQuery.length < 2 || !token) {
            searchUsersApi.fetchData("about:blank", token); // Clear results
            return;
        }

        const timeout = setTimeout(() => {
            const url = `${import.meta.env.VITE_API_BASE_URL}/api/friend/search?q=${encodeURIComponent(searchQuery)}`;
            console.log("Search URL:", url); // Debug log
            searchUsersApi.fetchData(url, token);
        }, 400);

        return () => clearTimeout(timeout);
    }, [searchQuery, token]);

    // Refresh after sending request
    useEffect(() => {
        if (requestApi.result?.success) {
            refreshSent();
            setAddingUserId(null); // Reset after success
        }
    }, [requestApi.result]);

    useEffect(() => {
        if (requestApi.responseError) {
            setAddingUserId(null); // Reset on error
        }
    }, [requestApi.responseError]);

    // Refresh after removing friend
    useEffect(() => {
        if (removeApi.result?.success) {
            refreshFriends();
            setRemovingUserId(null); // Reset after success
        }
    }, [removeApi.result]);

    useEffect(() => {
        if (removeApi.responseError) {
            setRemovingUserId(null); // Reset on error
        }
    }, [removeApi.responseError]);

    const friendsList = Array.isArray(friendsApi.result)
        ? friendsApi.result
        : friendsApi.result?.data || [];

    const pendingList = Array.isArray(pendingApi.result)
        ? pendingApi.result
        : pendingApi.result?.data || [];

    const sentList = Array.isArray(sentApi.result)
        ? sentApi.result
        : sentApi.result?.data || [];

    const pendingIds = pendingList.map((p) => p.user_id);
    const friendsIds = friendsList.map((f) => f.user_id);
    const sentIds = sentList.map((s) => s.user_id);

    const searchResults = (() => {
        // Ensure we have a valid result object
        if (!searchUsersApi.result) return [];
        
        // Extract data array from response
        const data = Array.isArray(searchUsersApi.result) 
            ? searchUsersApi.result 
            : searchUsersApi.result?.data || [];
        
        // Validate data is an array
        if (!Array.isArray(data)) {
            console.warn("Search API returned non-array data:", searchUsersApi.result);
            return [];
        }
        
        // Filter out current user, pending, friends, and sent requests
        return data.filter(
            (u) =>
                u.user_id !== myId &&
                !pendingIds.includes(u.user_id) &&
                !friendsIds.includes(u.user_id) &&
                !sentIds.includes(u.user_id),
        );
    })();

    const sendFriendRequest = (receiverId) => {
        setAddingUserId(receiverId);
        requestApi.postData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/request",
            { receiverId },
            token,
        );
    };

    const removeFriend = (friendUserId) => {
        setRemovingUserId(friendUserId);
        removeApi.postData(
            import.meta.env.VITE_API_BASE_URL + "/api/friend/remove",
            { friendId: friendUserId },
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
                        addingUserId={addingUserId}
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
                                onRemove={removeFriend}
                                removingUserId={removingUserId}
                                removeLoading={removeApi.loading}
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

import { memo, useMemo, useState } from "react";
import { FaBuilding, FaComments, FaSearch, FaUsers } from "react-icons/fa";

const ChatSidebar = memo(function ChatSidebar({
    conversations,
    friends,
    organizations,
    activeTab,
    setActiveTab,
    setActiveConversation,
    currentUserId,
    onOrganizationClick,
    onFriendClick,
}) {
    const [searchTerm, setSearchTerm] = useState("");

    const getUnreadCount = (conversation) => {
        const numericUnread =
            Number(conversation?.unreadCount) ||
            Number(conversation?.unread_count) ||
            Number(conversation?.unreadMessages) ||
            Number(conversation?.unread_messages) ||
            0;

        if (numericUnread > 0) return numericUnread;
        if (conversation?.unread === true || conversation?.is_unread === true)
            return 1;

        return 0;
    };

    const lowerSearchTerm = searchTerm.toLowerCase();

    const filteredConversations = useMemo(() => {
        if (activeTab !== "chats") return [];
        return (conversations || []).filter((conv) => {
            const other = conv.participants?.find(
                (p) => p.id !== currentUserId,
            );
            return other?.name?.toLowerCase().includes(lowerSearchTerm);
        });
    }, [conversations, currentUserId, lowerSearchTerm, activeTab]);

    const totalUnreadChats = useMemo(() => {
        return (conversations || []).reduce(
            (sum, conversation) => sum + getUnreadCount(conversation),
            0,
        );
    }, [conversations]);


    const conversationUserIds = useMemo(() => {
        return new Set(
            (conversations || [])
                .map((conv) => {
                    const other = conv.participants?.find(
                        (p) => p.id !== currentUserId,
                    );
                    return other?.id;
                })
                .filter(Boolean),
        );
    }, [conversations, currentUserId]);


    const friendsWithoutConv = useMemo(() => {
        if (activeTab !== "friends") return [];
        return (friends || [])
            .filter((f) => !conversationUserIds.has(f.user_id))
            .filter((f) => f.name?.toLowerCase().includes(lowerSearchTerm));
    }, [friends, conversationUserIds, lowerSearchTerm, activeTab]);

    const filteredOrganizations = useMemo(() => {
        if (activeTab !== "organizations") return [];
        return (organizations || []).filter((org) =>
            org.name?.toLowerCase().includes(lowerSearchTerm),
        );
    }, [organizations, lowerSearchTerm, activeTab]);

    console.log("organizations:", organizations);
    return (
        <div className="w-full md:w-80 flex flex-col h-full border-r border-white/10 bg-[#0F172A]/60 backdrop-blur-md">
            <div className="flex border-b border-white/10">
                <button
                    onClick={() => setActiveTab("chats")}
                    className={`flex-1 flex items-center justify-center gap-2 p-4 text-sm font-medium transition-colors ${
                        activeTab === "chats"
                            ? "text-blue-400 border-b-2 border-blue-500"
                            : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                    aria-label="Show recent chats"
                >
                    <FaComments /> Chats
                    {totalUnreadChats > 0 && (
                        <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                            {totalUnreadChats > 9 ? "9+" : totalUnreadChats}
                        </span>
                    )}
                </button>
                <button
                    onClick={() => setActiveTab("friends")}
                    className={`flex-1 flex items-center justify-center gap-2 p-4 text-sm font-medium transition-colors ${
                        activeTab === "friends"
                            ? "text-blue-400 border-b-2 border-blue-500"
                            : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                    aria-label="Show friends list"
                >
                    <FaUsers /> Friends
                </button>
                <button
                    onClick={() => setActiveTab("organizations")}
                    className={`flex-1 flex items-center justify-center gap-2 p-4 text-sm font-medium transition-colors ${
                        activeTab === "organizations"
                            ? "text-blue-400 border-b-2 border-blue-500"
                            : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                >
                    <FaBuilding /> Organizations
                </button>
            </div>

            <div className="p-4 border-b border-white/10">
                <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                    <input
                        type="text"
                        placeholder={`Search ${activeTab}...`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white placeholder-white/40 focus:outline-none focus:border-blue-500/50"
                        aria-label={`Search ${activeTab}`}
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {activeTab === "chats" ? (
                    filteredConversations.length > 0 ? (
                        <>
                            {filteredConversations.map((conversation, idx) => {
                                const other = conversation.participants?.find(
                                    (p) => p.id !== currentUserId,
                                );
                                const unreadCount = getUnreadCount(conversation);

                                return (
                                    <button
                                        key={`conv-${conversation.id}-${idx}`}
                                        onClick={() =>
                                            setActiveConversation(conversation)
                                        }
                                        className={`w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors border-b border-white/5 ${
                                            unreadCount > 0 ? "bg-blue-500/5" : ""
                                        }`}
                                    >
                                        <div className="flex-shrink-0">
                                            <img
                                                loading="lazy"
                                                src={`${import.meta.env.VITE_API_BASE_URL}/api/user/${other?.id}/avatar`}
                                                alt={other?.name || "User"}
                                                className="w-10 h-10 rounded-full object-cover"
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    e.target.src =
                                                        "/default-avatar.png";
                                                }}
                                            />
                                        </div>

                                        <div className="flex-1 min-w-0 text-left">
                                            <p className={`font-medium truncate ${unreadCount > 0 ? "text-white" : "text-white"}`}>
                                                {other?.name || "Unknown User"}
                                            </p>

                                            {conversation.lastMessage && (
                                                <p className={`text-sm truncate ${unreadCount > 0 ? "text-white/80" : "text-white/50"}`}>
                                                    {conversation.lastMessage}
                                                </p>
                                            )}
                                        </div>

                                        {unreadCount > 0 && (
                                            <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-blue-500 text-white text-[11px] font-semibold flex items-center justify-center leading-none">
                                                {unreadCount > 9 ? "9+" : unreadCount}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </>
                    ) : (
                        <div className="p-8 text-center text-white/40">
                            No recent conversations found
                        </div>
                    )
                ) : activeTab === "friends" ? (
                    friendsWithoutConv.length > 0 ? (
                        <>
                            {friendsWithoutConv.map((friend, idx) => (
                                <button
                                    key={`friend-${friend.user_id}-${idx}`}
                                    onClick={() =>
                                        onFriendClick && onFriendClick(friend)
                                    }
                                    className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors border-b border-white/5"
                                >
                                    <div className="flex-shrink-0">
                                        <img
                                            loading="lazy"
                                            src={`${import.meta.env.VITE_API_BASE_URL}/api/user/${friend.user_id}/avatar`}
                                            alt={friend.name}
                                            className="w-10 h-10 rounded-full object-cover"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src =
                                                    "/default-avatar.png";
                                            }}
                                        />
                                    </div>

                                    <div className="flex-1 min-w-0 text-left">
                                        <p className="font-medium text-white truncate">
                                            {friend.name}
                                        </p>
                                        <p className="text-sm text-blue-400/80 truncate">
                                            Start a conversation
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </>
                    ) : (
                        <div className="p-8 text-center text-white/40">
                            No new friends to start chat with
                        </div>
                    )
                ) : filteredOrganizations.length > 0 ? (
                    filteredOrganizations.map((org, idx) => (
                        <button
                            key={`org-${org.user_id || org.id}-${idx}`}
                            onClick={() =>
                                onOrganizationClick && onOrganizationClick(org)
                            }
                            className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors border-b border-white/5 last:border-b-0"
                        >
                            <div className="flex-shrink-0">
                                <img
                                    loading="lazy"
                                    src={`${import.meta.env.VITE_API_BASE_URL}/api/user/${org.user_id || org.id}/avatar`}
                                    alt={org.name}
                                    className="w-10 h-10 rounded-lg object-cover"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "/default-avatar.png";
                                    }}
                                />
                            </div>

                            <div className="flex-1 min-w-0 text-left">
                                <p className="font-medium text-white truncate">
                                    {org.name}
                                </p>
                                {org.memberCount && (
                                    <p className="text-sm text-white/50">
                                        {org.memberCount} members
                                    </p>
                                )}
                            </div>
                        </button>
                    ))
                ) : (
                    <div className="p-8 text-center text-white/40">
                        No organizations found
                    </div>
                )}
            </div>
        </div>
    );
});

export default ChatSidebar;

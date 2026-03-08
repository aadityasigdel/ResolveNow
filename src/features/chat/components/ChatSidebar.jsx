import { FaUsers, FaBuilding, FaSearch, FaUserCircle, FaComments } from "react-icons/fa";
import { useState, useMemo, memo } from "react";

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

    const lowerSearchTerm = searchTerm.toLowerCase();

    const filteredConversations = useMemo(() => {
        if (activeTab !== "chats") return [];
        return (conversations || []).filter((conv) => {
            const other = conv.participants?.find((p) => p.id !== currentUserId);
            return other?.name?.toLowerCase().includes(lowerSearchTerm);
        });
    }, [conversations, currentUserId, lowerSearchTerm, activeTab]);

    // Extract user IDs of people we already have a conversation with
    const conversationUserIds = useMemo(() => {
        return new Set(
            (conversations || [])
                .map((conv) => {
                    const other = conv.participants?.find((p) => p.id !== currentUserId);
                    return other?.id;
                })
                .filter(Boolean)
        );
    }, [conversations, currentUserId]);

    // Filter out friends  to avoid duplicates
    const friendsWithoutConv = useMemo(() => {
        if (activeTab !== "friends") return [];
        return (friends || [])
            .filter((f) => !conversationUserIds.has(f.user_id))
            .filter((f) => f.name?.toLowerCase().includes(lowerSearchTerm));
    }, [friends, conversationUserIds, lowerSearchTerm, activeTab]);

    const filteredOrganizations = useMemo(() => {
        if (activeTab !== "organizations") return [];
        return (organizations || []).filter((org) =>
            org.name?.toLowerCase().includes(lowerSearchTerm)
        );
    }, [organizations, lowerSearchTerm, activeTab]);

    return (
        <div className="w-full md:w-80 flex flex-col h-full border-r border-white/10 bg-[#0F172A]/60 backdrop-blur-md">
            {/* Tab Navigation */}
            <div className="flex border-b border-white/10">
                <button
                    onClick={() => setActiveTab("chats")}
                    className={`flex-1 flex items-center justify-center gap-2 p-4 text-sm font-medium transition-colors ${activeTab === "chats"
                        ? "text-blue-400 border-b-2 border-blue-500"
                        : "text-white/60 hover:text-white hover:bg-white/5"
                        }`}
                    aria-label="Show recent chats"
                >
                    <FaComments /> Chats
                </button>
                <button
                    onClick={() => setActiveTab("friends")}
                    className={`flex-1 flex items-center justify-center gap-2 p-4 text-sm font-medium transition-colors ${activeTab === "friends"
                        ? "text-blue-400 border-b-2 border-blue-500"
                        : "text-white/60 hover:text-white hover:bg-white/5"
                        }`}
                    aria-label="Show friends list"
                >
                    <FaUsers /> Friends
                </button>
                {organizations && organizations.length > 0 && (
                    <button
                        onClick={() => setActiveTab("organizations")}
                        className={`flex-1 flex items-center justify-center gap-2 p-4 text-sm font-medium transition-colors ${activeTab === "organizations"
                            ? "text-blue-400 border-b-2 border-blue-500"
                            : "text-white/60 hover:text-white hover:bg-white/5"
                            }`}
                    >
                        <FaBuilding /> Organizations
                    </button>
                )}
            </div>

            {/* Search Input */}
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

            {/* Content List */}
            <div className="flex-1 overflow-y-auto">
                {activeTab === "chats" ? (
                    filteredConversations.length > 0 ? (
                        <>
                            {filteredConversations.map((conversation, idx) => {
                                const other = conversation.participants?.find(
                                    (p) => p.id !== currentUserId,
                                );

                                return (
                                    <button
                                        key={`conv-${conversation.id}-${idx}`}
                                        onClick={() =>
                                            setActiveConversation(conversation)
                                        }
                                        className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors border-b border-white/5"
                                    >
                                        <div className="flex-shrink-0">
                                            {other?.avatar ? (
                                                <img
                                                    loading="lazy"
                                                    src={other.avatar?.startsWith('data:') ? other.avatar : `data:image/png;base64,${other.avatar}`}
                                                    alt={other.name}
                                                    className="w-10 h-10 rounded-full object-cover"
                                                />
                                            ) : (
                                                <img
                                                    loading="lazy"
                                                    src="/default-avatar.png"
                                                    alt="Default Avatar"
                                                    className="w-10 h-10 rounded-full object-cover"
                                                />
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0 text-left">
                                            <p className="font-medium text-white truncate">
                                                {other?.name || "Unknown User"}
                                            </p>

                                            {conversation.lastMessage && (
                                                <p className="text-sm text-white/50 truncate">
                                                    {conversation.lastMessage}
                                                </p>
                                            )}
                                        </div>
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
                            {/* Render friends without conversations */}
                            {friendsWithoutConv.map((friend, idx) => (
                                <button
                                    key={`friend-${friend.user_id}-${idx}`}
                                    onClick={() =>
                                        onFriendClick && onFriendClick(friend)
                                    }
                                    className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors border-b border-white/5"
                                >
                                    <div className="flex-shrink-0">
                                        {friend.user_avatar ? (
                                            <img
                                                loading="lazy"
                                                src={friend.user_avatar?.startsWith('data:') ? friend.user_avatar : `data:image/png;base64,${friend.user_avatar}`}
                                                alt={friend.name}
                                                className="w-10 h-10 rounded-full object-cover"
                                            />
                                        ) : (
                                            <img
                                                loading="lazy"
                                                src="/default-avatar.png"
                                                alt="Default Avatar"
                                                className="w-10 h-10 rounded-full object-cover"
                                            />
                                        )}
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
                            key={`org-${org.id}-${idx}`}
                            onClick={() =>
                                onOrganizationClick && onOrganizationClick(org)
                            }
                            className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors border-b border-white/5 last:border-b-0"
                        >
                            <div className="flex-shrink-0">
                                {org.avatar ? (
                                    <img
                                        loading="lazy"
                                        src={org.avatar?.startsWith('data:') ? org.avatar : `data:image/png;base64,${org.avatar}`}
                                        alt={org.name}
                                        className="w-10 h-10 rounded-lg object-cover"
                                    />
                                ) : (
                                    <img
                                        loading="lazy"
                                        src="/default-avatar.png"
                                        alt="Default Avatar"
                                        className="w-10 h-10 rounded-lg object-cover"
                                    />
                                )}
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

import { FaUsers, FaBuilding, FaSearch, FaUserCircle } from "react-icons/fa";
import { useState } from "react";

export default function ChatSidebar({
    conversations,
    organizations,
    activeTab,
    setActiveTab,
    setActiveConversation,
    currentUserId,
}) {
    const [searchTerm, setSearchTerm] = useState("");

    const filteredConversations = (conversations || []).filter((conv) => {
        const other = conv.participants?.find((p) => p.id !== currentUserId);
        return other?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const filteredOrganizations = (organizations || []).filter((org) =>
        org.name?.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    return (
        <div className="w-full md:w-80 flex flex-col h-full border-r border-white/10 bg-[#0F172A]/60 backdrop-blur-md">
            {/* Tab Navigation */}
            <div className="flex border-b border-white/10">
                <button
                    onClick={() => setActiveTab("friends")}
                    className={`flex-1 flex items-center justify-center gap-2 p-4 text-sm font-medium transition-colors ${
                        activeTab === "friends"
                            ? "text-blue-400 border-b-2 border-blue-500"
                            : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                    aria-label="Show friends conversations"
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
                    aria-label="Show organization conversations"
                >
                    <FaBuilding /> Organizations
                </button>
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
                {activeTab === "friends" ? (
                    filteredConversations.length > 0 ? (
                        filteredConversations.map((conversation) => {
                            const other = conversation.participants?.find(
                                (p) => p.id !== currentUserId,
                            );

                            return (
                                <button
                                    key={conversation.id}
                                    onClick={() =>
                                        setActiveConversation(conversation)
                                    }
                                    className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors border-b border-white/5 last:border-b-0"
                                >
                                    <div className="flex-shrink-0">
                                        {other?.avatar ? (
                                            <img
                                                src={other.avatar}
                                                alt={other.name}
                                                className="w-10 h-10 rounded-full object-cover"
                                            />
                                        ) : (
                                            <FaUserCircle className="w-10 h-10 text-white/40" />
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
                        })
                    ) : (
                        <div className="p-8 text-center text-white/40">
                            No conversations found
                        </div>
                    )
                ) : filteredOrganizations.length > 0 ? (
                    filteredOrganizations.map((org) => (
                        <button
                            key={org.id}
                            onClick={() => {}}
                            className="w-full flex items-center gap-3 p-4 hover:bg-white/5 transition-colors border-b border-white/5 last:border-b-0"
                        >
                            <div className="flex-shrink-0">
                                {org.avatar ? (
                                    <img
                                        src={org.avatar}
                                        alt={org.name}
                                        className="w-10 h-10 rounded-lg object-cover"
                                    />
                                ) : (
                                    <FaBuilding className="w-10 h-10 text-white/40" />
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
}

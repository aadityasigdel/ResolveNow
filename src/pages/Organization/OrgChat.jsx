import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Sidebar from "../../components/ui/Sidebar";
import SIDEBAR_MENU from "../../constants/OrganizationMenu";
import ChatSidebar from "../../features/chat/components/ChatSidebar";
import { useChatConversations } from "../../features/chat/hooks/useChatConversations";
import { useChatMessages } from "../../features/chat/hooks/useChatMessages";
import { useChatSocket } from "../../features/chat/hooks/useChatSocket";
import useFetchData from "../../hooks/FetchData";
export default function Chat() {
    const token = useSelector((s) => s.auth.token);
    const currentUser = useSelector((s) => s.auth.user);

    const { fetchData, result, loading, responseError } = useFetchData();
    const friendsApi = useFetchData();

    // STATES
    const [activeConversation, setActiveConversation] = useState(null);
    const [activeTab, setActiveTab] = useState("friends");
    const [newMessage, setNewMessage] = useState("");
    const [isSending, setIsSending] = useState(false);

    // HOOKS
    const { conversations } = useChatConversations(token);
    const { messages, setMessages } = useChatMessages(
        token,
        activeConversation,
    );

    const currentUserId = currentUser?.user_id || currentUser?.id;

    useChatSocket(token, currentUserId, activeConversation, (message) =>
        setMessages((prev) => [...prev, message]),
    );

    useEffect(() => {
        if (!token) return;
        friendsApi.fetchData(`${import.meta.env.VITE_API_BASE_URL}/api/friend/list`, token);
    }, [token]);

    const friendsList = Array.isArray(friendsApi.result?.data)
        ? friendsApi.result.data
        : [];

    const handleStartConversation = async (
        participantId,
        participantName,
        participantAvatar,
    ) => {
        try {
            const response = await fetch(
                import.meta.env.VITE_API_BASE_URL + "/api/conversations",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        receiverId: participantId,
                    }),
                },
            );
            const data = await response.json();
            if (data.success) {
                const newConvId = data.data.id;
                setActiveConversation({
                    id: newConvId,
                    participants: [
                        {
                            id: participantId,
                            name: participantName,
                            avatar: participantAvatar,
                        },
                        {
                            id: currentUserId,
                            name: currentUser?.name || "Me",
                            avatar: currentUser?.avatar,
                        },
                    ],
                });
                setActiveTab("friends");
            }
        } catch (error) {
            console.error("Error creating conversation:", error);
        }
    };

    const handleFriendClick = (friend) => {
        handleStartConversation(
            friend.user_id,
            friend.name,
            friend.user_avatar,
        );
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeConversation) return;

        setIsSending(true);
        try {
            const response = await fetch(import.meta.env.VITE_API_BASE_URL + "/api/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    conversationId: activeConversation.id,
                    content: newMessage,
                    type: "text",
                }),
            });

            const data = await response.json();
            if (data.success) {
                setNewMessage("");
            } else {
                console.error("Failed to send message:", data.error);
            }
        } catch (error) {
            console.error("Error sending message:", error);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="min-h-screen flex  bg-gradient-to-b from-[#0F172A] to-[#0B1120] text-white">
            <Sidebar menuItems={SIDEBAR_MENU} headerText="Organization" />

            <div className="flex-1 max-w-7xl mx-auto w-full p-4">
                <div className="h-[calc(100vh-120px)] bg-[#14184B]/30 backdrop-blur-sm rounded-2xl border border-white/10 flex overflow-hidden">
                    {/* Sidebar */}
                    <ChatSidebar
                        conversations={conversations || []}
                        friends={friendsList}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        setActiveConversation={setActiveConversation}
                        currentUserId={currentUserId}
                        onFriendClick={handleFriendClick}
                    />

                    {/* Chat Area */}
                    <div className="flex-1 flex flex-col bg-[#0F172A]/60">
                        {activeConversation ? (
                            <div className="flex-1 flex flex-col overflow-hidden h-full">
                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {(messages || []).length === 0 ? (
                                        <div className="flex-1 flex items-center justify-center text-white/50 h-full">
                                            Start your conversation...
                                        </div>
                                    ) : (
                                        (messages || []).map((msg, idx) => (
                                            <div
                                                key={msg.id ? `msg-${msg.id}` : `msg-idx-${idx}`}
                                                className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${msg.sender_id ===
                                                    currentUserId
                                                    ? "ml-auto bg-blue-600 text-white rounded-br-none"
                                                    : "mr-auto bg-white/10 text-white rounded-bl-none"
                                                    }`}
                                            >
                                                {msg.content}
                                            </div>
                                        ))
                                    )}
                                </div>
                                <div className="p-4 border-t border-white/10 mt-auto">
                                    <form
                                        onSubmit={handleSendMessage}
                                        className="flex gap-2"
                                    >
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) =>
                                                setNewMessage(e.target.value)
                                            }
                                            placeholder="Type a message..."
                                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-white/40 focus:outline-none focus:border-blue-500/50"
                                            disabled={isSending}
                                        />
                                        <button
                                            type="submit"
                                            disabled={
                                                !newMessage.trim() || isSending
                                            }
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isSending ? "Sending..." : "Send"}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex items-center justify-center text-white/60">
                                Select a conversation to start chatting
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

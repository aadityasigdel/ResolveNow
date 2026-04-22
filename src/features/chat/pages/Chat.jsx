import { Image, Send, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaComments } from "react-icons/fa";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";
import Navbar from "../../../widgets/navigation/Navbar";
import { useChatConversations } from "../hooks/useChatConversations";
import { useChatMessages } from "../hooks/useChatMessages";
import { useChatSocket } from "../hooks/useChatSocket";
import ChatSidebar from "../ui/ChatSidebar";

export default function Chat() {
    const token = useSelector((s) => s.auth.token);
    const currentUser = useSelector((s) => s.auth.user);

    const { fetchData, result, loading, responseError } = useFetchData();
    const friendsApi = useFetchData();
    const { postData: createConversation, result: convResult } = usePostData();
    const { postData: sendMessage, result: messageResult, loading: messageSending } = usePostData();

   
    const [activeConversation, setActiveConversation] = useState(null);
    const [activeTab, setActiveTab] = useState("chats");
    const [organizations, setOrganizations] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

 
    const { conversations, setConversations, refreshConversations } = useChatConversations(token);
    const { messages, setMessages } = useChatMessages(
        token,
        activeConversation,
    );

    const currentUserId = currentUser?.user_id || currentUser?.id;

    const appendMessageUnique = useCallback((message) => {
        if (!message) return;

        setMessages((prev) => {
            const exists = prev.some((m) => {
                if (m?.id && message?.id) {
                    return m.id === message.id;
                }

                return (
                    m?.created_at === message?.created_at &&
                    m?.sender_id === message?.sender_id &&
                    m?.content === message?.content
                );
            });

            return exists ? prev : [...prev, message];
        });
    }, [setMessages]);

    const upsertConversationWithMessage = useCallback((message) => {
        if (!message) return;

        setConversations((prev) => {
            const list = Array.isArray(prev) ? prev : [];
            const conversationId = Number(message.conversation_id || message.conversationId);
            const existingIndex = list.findIndex(
                (conv) => Number(conv.id) === conversationId,
            );

            if (existingIndex === -1) {
                return list;
            }

            const next = [...list];
            next[existingIndex] = {
                ...next[existingIndex],
                lastMessage: message.type === "image"
                    ? "Image"
                    : (message.content || ""),
                sort_date: message.created_at || new Date().toISOString(),
            };

            const [updated] = next.splice(existingIndex, 1);
            next.unshift(updated);
            return next;
        });
    }, [setConversations]);

    useChatSocket(token, currentUserId, activeConversation, (message) =>
        {
            appendMessageUnique(message);
            upsertConversationWithMessage(message);
        },
    );

    const [fetchedTargets, setFetchedTargets] = useState({
        orgs: false,
        friends: false,
    });

    useEffect(() => {
        if (!token) return;

        if (activeTab === "organizations") {
            fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/api/organizations`,
                token,
            );
        }

        if (activeTab === "friends") {
            friendsApi.fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/api/friend/list`,
                token,
            );
        }
    }, [token, activeTab]);

    useEffect(() => {
        if (result?.data) {
            setOrganizations(result.data);
        }
    }, [result?.data]);

    const friendsList = useMemo(() => {
        return Array.isArray(friendsApi.result?.data)
            ? friendsApi.result.data
            : [];
    }, [friendsApi.result?.data]);

    const handleStartConversation = useCallback(
        async (participantId, participantName, participantAvatar) => {
            try {
                await createConversation(
                    import.meta.env.VITE_API_BASE_URL + "/api/conversations",
                    {
                        receiverId: participantId,
                    },
                    token
                );
            } catch (error) {
                console.error("Error creating conversation:", error);
            }
        },
        [token, currentUserId, currentUser, createConversation],
    );

    useEffect(() => {
        if (convResult?.success) {
            const data = convResult;
            if (data.data?.id) {
                const newConvId = data.data.id;
                const participantId = data.data.participants?.[0]?.id;
                const participantName = data.data.participants?.[0]?.name;
                const participantAvatar = data.data.participants?.[0]?.avatar;

                const newConv = {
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
                };
                setActiveConversation(newConv);
                setActiveTab("chats");
                refreshConversations();
            }
        }
    }, [convResult, currentUserId, currentUser?.name, currentUser?.avatar, refreshConversations]);

    const handleOrganizationClick = useCallback(
        (org) => {
            handleStartConversation(org.user_id, org.name, org.avatar);
        },
        [handleStartConversation],
    );

    const handleFriendClick = useCallback(
        (friend) => {
            handleStartConversation(
                friend.user_id,
                friend.name,
                friend.user_avatar,
            );
        },
        [handleStartConversation],
    );

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = () => {
        setSelectedImage(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if ((!newMessage.trim() && !selectedImage) || !activeConversation)
            return;

        const formData = new FormData();
        formData.append("conversationId", activeConversation.id);
        if (newMessage.trim()) formData.append("content", newMessage);
        if (selectedImage) formData.append("image", selectedImage);
        formData.append("type", selectedImage ? "image" : "text");

        const response = await sendMessage(
            import.meta.env.VITE_API_BASE_URL + "/api/messages",
            formData,
            token
        );

        if (response?.success && response?.data) {
            appendMessageUnique(response.data);
            upsertConversationWithMessage(response.data);
            setNewMessage("");
            handleRemoveImage();
            refreshConversations();
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#0F172A] to-[#0B1120] text-white">
            <Navbar />

            <div className="flex-1 max-w-7xl mx-auto w-full p-4">
                <div className="h-[calc(100vh-120px)] bg-[#14184B]/30 backdrop-blur-sm rounded-2xl border border-white/10 flex overflow-hidden relative">
                
                    <div className={`${activeConversation ? "hidden md:flex" : "flex"} w-full md:w-80 h-full border-r border-white/10`}>
                        <ChatSidebar
                            conversations={conversations || []}
                            friends={friendsList}
                            organizations={organizations}
                            activeTab={activeTab}
                            setActiveTab={setActiveTab}
                            setActiveConversation={setActiveConversation}
                            currentUserId={currentUserId}
                            onOrganizationClick={handleOrganizationClick}
                            onFriendClick={handleFriendClick}
                        />
                    </div>

                
                    <div className={`${activeConversation ? "flex" : "hidden md:flex"} flex-1 flex flex-col bg-[#0F172A]/60`}>
                        {activeConversation ? (
                            <div className="flex-1 flex flex-col overflow-hidden h-full">
                              
                                <div className="p-4 border-b border-white/10 flex items-center gap-3">
                                    <button 
                                        onClick={() => setActiveConversation(null)}
                                        className="md:hidden p-2 hover:bg-white/10 rounded-full transition-colors"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
                                    </button>
                                    <div className="flex items-center gap-3">
                                        <img 
                                            src={`${import.meta.env.VITE_API_BASE_URL}/api/user/${activeConversation.participants?.find(p => p.id !== currentUserId)?.id}/avatar`}
                                            alt="Avatar"
                                            className="w-10 h-10 rounded-full object-cover border border-white/10"
                                            onError={(e) => { e.target.src = "/default-avatar.png" }}
                                        />
                                        <div>
                                            <h3 className="font-semibold">
                                                {activeConversation.participants?.find(p => p.id !== currentUserId)?.name || "Chat"}
                                            </h3>
                                            <p className="text-xs text-green-400">Online</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {(messages || []).length === 0 ? (
                                        <div className="flex-1 flex items-center justify-center text-white/50 h-full">
                                            Start your conversation...
                                        </div>
                                    ) : (
                                        (messages || []).map((msg, idx) => (
                                            <div
                                                key={
                                                    msg.id
                                                        ? `msg-${msg.id}`
                                                        : `msg-idx-${idx}`
                                                }
                                                className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                                                    msg.sender_id ===
                                                    currentUserId
                                                        ? "ml-auto bg-blue-600 text-white rounded-br-none"
                                                        : "mr-auto bg-white/10 text-white rounded-bl-none"
                                                }`}
                                            >
                                                {msg.image_data && (
                                                    <img
                                                        src={msg.image_data}
                                                        alt="Sent"
                                                        className="max-w-full rounded-lg mb-2 cursor-pointer hover:opacity-90 transition-opacity"
                                                    />
                                                )}
                                                {msg.content}
                                            </div>
                                        ))
                                    )}
                                </div>
                                <div className="p-4 border-t border-white/10 mt-auto bg-[#0F172A]/80">
                                    {imagePreview && (
                                        <div className="relative inline-block mb-3">
                                            <img
                                                src={imagePreview}
                                                alt="Preview"
                                                className="h-20 w-20 object-cover rounded-lg border border-white/20"
                                            />
                                            <button
                                                onClick={handleRemoveImage}
                                                className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 shadow-lg"
                                            >
                                                <X size={12} />
                                            </button>
                                        </div>
                                    )}
                                    <form
                                        onSubmit={handleSendMessage}
                                        className="flex items-center gap-2"
                                    >
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleImageChange}
                                            accept="image/*"
                                            className="hidden"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                fileInputRef.current?.click()
                                            }
                                            className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-xl transition-all"
                                            disabled={messageSending}
                                        >
                                            <Image size={24} />
                                        </button>
                                        <input
                                            type="text"
                                            value={newMessage}
                                            onChange={(e) =>
                                                setNewMessage(e.target.value)
                                            }
                                            placeholder="Type a message..."
                                            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white placeholder-white/40 focus:outline-none focus:border-blue-500/50"
                                            disabled={messageSending}
                                        />
                                        <button
                                            type="submit"
                                            disabled={
                                                (!newMessage.trim() &&
                                                    !selectedImage) ||
                                                messageSending
                                            }
                                            className="bg-blue-600 hover:bg-blue-700 text-white p-2 sm:px-5 sm:py-2 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            <Send
                                                size={18}
                                                className={
                                                    messageSending
                                                        ? "animate-pulse"
                                                        : ""
                                                }
                                            />
                                            <span className="hidden sm:inline">
                                                {messageSending
                                                    ? "Sending..."
                                                    : "Send"}
                                            </span>
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ) : (
                            <div className="flex-1 flex items-center justify-center text-white/60 flex-col gap-4 p-6 text-center">
                                <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-500">
                                    <FaComments size={40} />
                                </div>
                                <div>
                                    <h2 className="text-xl font-semibold text-white mb-2">Your Messages</h2>
                                    <p className="max-w-xs text-sm">Select a friend or organization from the sidebar to start a conversation.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

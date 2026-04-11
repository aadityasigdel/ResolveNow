import { Image, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FaComments } from "react-icons/fa";
import { useSelector } from "react-redux";
import SIDEBAR_MENU from "../../../constants/OrganizationMenu";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";
import Sidebar from "../../../shared/ui/Sidebar";
import { useChatConversations } from "../../chat/hooks/useChatConversations";
import { useChatMessages } from "../../chat/hooks/useChatMessages";
import { useChatSocket } from "../../chat/hooks/useChatSocket";
import ChatSidebar from "../../chat/ui/ChatSidebar";
export default function Chat() {
    const token = useSelector((s) => s.auth.token);
    const currentUser = useSelector((s) => s.auth.user);

    const { fetchData, result, loading, responseError } = useFetchData();
    const friendsApi = useFetchData();
    const { postData: createConversation, result: convResult } = usePostData();
    const { postData: sendMessage, result: messageResult, loading: isSending } = usePostData();

    
    const [activeConversation, setActiveConversation] = useState(null);
    const [activeTab, setActiveTab] = useState("friends");
    const [newMessage, setNewMessage] = useState("");
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    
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
    };

    useEffect(() => {
        if (convResult?.success && convResult?.data?.id) {
            const newConvId = convResult.data.id;
            setActiveConversation({
                id: newConvId,
                participants: [
                    ...convResult.data.participants || []
                ],
            });
            setActiveTab("friends");
        }
    }, [convResult]);

    const handleFriendClick = (friend) => {
        handleStartConversation(
            friend.user_id,
            friend.name,
            friend.user_avatar,
        );
    };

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

    const getImageSrc = (msg) => {
        const candidate =
            msg?.image_data ||
            msg?.image ||
            msg?.image_url ||
            msg?.media_url ||
            null;

        if (!candidate) return null;
        if (candidate.startsWith("http://") || candidate.startsWith("https://") || candidate.startsWith("data:")) {
            return candidate;
        }
        if (candidate.startsWith("/")) {
            return `${import.meta.env.VITE_API_BASE_URL}${candidate}`;
        }

        return `data:image/jpeg;base64,${candidate}`;
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if ((!newMessage.trim() && !selectedImage) || !activeConversation) return;

        const formData = new FormData();
        formData.append("conversationId", activeConversation.id);
        if (newMessage.trim()) formData.append("content", newMessage);
        if (selectedImage) formData.append("image", selectedImage);
        formData.append("type", selectedImage ? "image" : "text");

        await sendMessage(
            import.meta.env.VITE_API_BASE_URL + "/api/messages",
            formData,
            token
        );
    };

    useEffect(() => {
        
            if (messageResult?.success) {
            setNewMessage("");
                handleRemoveImage();
        }
    }, [messageResult]);

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-b from-[#0F172A] to-[#0B1120] text-white">
            <Sidebar menuItems={SIDEBAR_MENU} headerText="Organization" />

            <div className="flex-1 max-w-7xl mx-auto w-full p-4">
                <div className="h-[calc(100vh-120px)] bg-[#14184B]/30 backdrop-blur-sm rounded-2xl border border-white/10 flex overflow-hidden">
                  
                    <div className={`${activeConversation ? "hidden md:flex" : "flex"} w-full md:w-80 h-full border-r border-white/10`}>
                        <ChatSidebar
                            conversations={conversations || []}
                            friends={friendsList}
                            activeTab={activeTab}
                            setActiveTab={setActiveTab}
                            setActiveConversation={setActiveConversation}
                            currentUserId={currentUserId}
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
                                            <h3 className="font-semibold text-white">
                                                {activeConversation.participants?.find(p => p.id !== currentUserId)?.name || "Chat"}
                                            </h3>
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                                <p className="text-xs text-green-400">Active now</p>
                                            </div>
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
                                                key={msg.id ? `msg-${msg.id}` : `msg-idx-${idx}`}
                                                className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${msg.sender_id ===
                                                    currentUserId
                                                    ? "ml-auto bg-blue-600 text-white rounded-br-none"
                                                    : "mr-auto bg-white/10 text-white rounded-bl-none"
                                                    }`}
                                            >
                                                {getImageSrc(msg) && (
                                                    <img
                                                        src={getImageSrc(msg)}
                                                        alt="Sent"
                                                        className="max-w-full rounded-lg mb-2 cursor-pointer hover:opacity-90 transition-opacity"
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = "none";
                                                        }}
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
                                            disabled={isSending}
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
                                            disabled={isSending}
                                        />
                                        <button
                                            type="submit"
                                            disabled={
                                                (!newMessage.trim() && !selectedImage) || isSending
                                            }
                                            className="bg-blue-600 hover:bg-blue-700 text-white p-2 sm:px-5 sm:py-2 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            <Send
                                                size={18}
                                                className={
                                                    isSending
                                                        ? "animate-pulse"
                                                        : ""
                                                }
                                            />
                                            <span className="hidden sm:inline">
                                                {isSending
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
                                    <h2 className="text-xl font-semibold text-white mb-2">Organization Chat</h2>
                                    <p className="max-w-xs text-sm">Select a conversation to start chatting with members or friends.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

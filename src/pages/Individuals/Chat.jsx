import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/Layout/Navbar";
import ChatSidebar from "../../components/Chat/ChatSidebar";
import { useChatSocket } from "../../components/Chat/Hooks/useChatSocket";
import { useChatMessages } from "../../components/Chat/Hooks/useChatMessages";
import { useChatConversations } from "../../components/Chat/Hooks/useChatConversations";
import useFetchData from "../../hooks/FetchData";

export default function Chat() {
    const token = useSelector((s) => s.auth.token);
    const currentUser = useSelector((s) => s.auth.user);

    const { fetchData, result, loading, responseError } = useFetchData();

    // STATES
    const [activeConversation, setActiveConversation] = useState(null);
    const [activeTab, setActiveTab] = useState("friends");
    const [organizations, setOrganizations] = useState([]);

    // HOOKS
    const { conversations } = useChatConversations(token);
    const { messages, setMessages } = useChatMessages(
        token,
        activeConversation,
    );

    useChatSocket(token, currentUser?.id, activeConversation, (message) =>
        setMessages((prev) => [...prev, message]),
    );

    useEffect(() => {
        if (!token) return;

        fetchData(`http://localhost:3000/api/organizations`, token);
    }, [token]);

    useEffect(() => {
        if (result?.data) {
            setOrganizations(result.data);
        }
    }, [result?.data]);

    console.log(organizations);

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#0F172A] to-[#0B1120] text-white">
            <Navbar />

            <div className="flex-1 max-w-7xl mx-auto w-full p-4">
                <div className="h-[calc(100vh-120px)] bg-[#14184B]/30 backdrop-blur-sm rounded-2xl border border-white/10 flex overflow-hidden">
                    {/* Sidebar */}
                    <ChatSidebar
                        conversations={conversations || []}
                        organizations={organizations}
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        setActiveConversation={setActiveConversation}
                        currentUserId={currentUser?.id}
                    />

                    {/* Chat Area */}
                    <div className="flex-1 flex flex-col bg-[#0F172A]/60">
                        {activeConversation ? (
                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {(messages || []).map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${
                                            msg.sender_id === currentUser?.id
                                                ? "ml-auto bg-blue-600 text-white rounded-br-none"
                                                : "mr-auto bg-white/10 text-white rounded-bl-none"
                                        }`}
                                    >
                                        {msg.content}
                                    </div>
                                ))}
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

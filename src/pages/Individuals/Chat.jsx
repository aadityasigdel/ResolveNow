import React, { useState, useEffect, useRef, useCallback } from "react";
import {
    FaPaperPlane,
    FaUserCircle,
    FaImage,
    FaSmile,
    FaEllipsisV,
    FaPhone,
    FaVideo,
    FaSearch,
} from "react-icons/fa";
import { IoMdCheckmarkCircle, IoMdClose } from "react-icons/io";
import { useSelector } from "react-redux";
import { io } from "socket.io-client";
import Navbar from "../../components/Layout/Navbar";
import useFetchData from "../../hooks/FetchData";
import usePostData from "../../hooks/PostData";


const API_URL = "http://localhost:3000";

export default function Chat() {
    const {
        fetchData: fetchConversations,
        result: conversationsResult,
        loading: conversationsLoading,
    } = useFetchData();
    const {
        fetchData: fetchMessages,
        result: messagesResult,
        loading: messagesLoading,
    } = useFetchData();
    const { postData: sendMessageApi } = usePostData();

    const token = useSelector((state) => state.auth.token);
    const currentUser = useSelector((state) => state.auth.user);

    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [typingUsers, setTypingUsers] = useState({});
    const [onlineUsers, setOnlineUsers] = useState(new Set());
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [isMobileView, setIsMobileView] = useState(false);
    const [showSidebar, setShowSidebar] = useState(true);

    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const socketRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    // Socket connection
    useEffect(() => {
        if (!token) return;

        socketRef.current = io(API_URL, {
            auth: { token },
            query: { userId: currentUser?.id },
        });

        const socket = socketRef.current;

        socket.on("connect", () => {
            console.log("Connected to chat");
        });

        socket.on("new-message", (message) => {
            if (message.conversation_id === activeConversation?.id) {
                setMessages((prev) => [...prev, message]);
            }

            // Update conversation last message
            setConversations((prev) =>
                prev.map((conv) =>
                    conv.id === message.conversation_id
                        ? {
                              ...conv,
                              last_message: message,
                              unread_count: (conv.unread_count || 0) + 1,
                          }
                        : conv,
                ),
            );
        });

        socket.on("typing", ({ conversationId, userId, isTyping }) => {
            setTypingUsers((prev) => ({
                ...prev,
                [conversationId]: { userId, isTyping },
            }));
        });

        socket.on("user-online", (userId) => {
            setOnlineUsers((prev) => new Set(prev).add(userId));
        });

        socket.on("user-offline", (userId) => {
            setOnlineUsers((prev) => {
                const newSet = new Set(prev);
                newSet.delete(userId);
                return newSet;
            });
        });

        socket.on("message-read", ({ conversationId, messageId }) => {
            setMessages((prev) =>
                prev.map((msg) =>
                    msg.id === messageId ? { ...msg, read: true } : msg,
                ),
            );
        });

        return () => {
            socket.disconnect();
        };
    }, [token, currentUser?.id, activeConversation?.id]);

    // Fetch conversations
    useEffect(() => {
        if (token) {
            fetchConversations(`${API_URL}/api/chat/conversations`, token);
        }
    }, [token]);

    // Set conversations from API
    useEffect(() => {
        if (conversationsResult?.data) {
            setConversations(conversationsResult.data);
        }
    }, [conversationsResult]);

    // Fetch messages when conversation changes
    useEffect(() => {
        if (token && activeConversation) {
            fetchMessages(
                `${API_URL}/api/chat/messages/${activeConversation.id}`,
                token,
            );

            // Mark messages as read
            socketRef.current?.emit("mark-read", {
                conversationId: activeConversation.id,
            });
        }
    }, [token, activeConversation]);

    // Set messages from API
    useEffect(() => {
        if (messagesResult?.data) {
            setMessages(messagesResult.data);
        }
    }, [messagesResult]);

    // Scroll to bottom on new messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Handle responsive layout
    useEffect(() => {
        const handleResize = () => {
            setIsMobileView(window.innerWidth < 768);
            if (window.innerWidth < 768) {
                setShowSidebar(!activeConversation);
            } else {
                setShowSidebar(true);
            }
        };

        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [activeConversation]);

    // Send message
    const handleSendMessage = useCallback(
        async (e) => {
            e?.preventDefault();

            if (!newMessage.trim() || !activeConversation) return;

            const messageData = {
                conversationId: activeConversation.id,
                content: newMessage,
                type: "text",
                receiverId: activeConversation.participants.find(
                    (p) => p.id !== currentUser?.id,
                )?.id,
            };

            // Clear input and stop typing indicator
            setNewMessage("");
            socketRef.current?.emit("stop-typing", {
                conversationId: activeConversation.id,
            });

            // Send via socket
            socketRef.current?.emit("send-message", messageData);

            // Also save to database via API
            try {
                await sendMessageApi(
                    `${API_URL}/api/chat/messages`,
                    messageData,
                    token,
                );
            } catch (error) {
                console.error("Failed to save message:", error);
            }
        },
        [
            newMessage,
            activeConversation,
            currentUser?.id,
            sendMessageApi,
            token,
        ],
    );

    // Handle typing
    const handleTyping = useCallback(
        (e) => {
            setNewMessage(e.target.value);

            if (!activeConversation) return;

            // Clear existing timeout
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }

            // Emit typing event
            socketRef.current?.emit("typing", {
                conversationId: activeConversation.id,
                isTyping: true,
            });

            // Set timeout to stop typing
            typingTimeoutRef.current = setTimeout(() => {
                socketRef.current?.emit("typing", {
                    conversationId: activeConversation.id,
                    isTyping: false,
                });
            }, 1000);
        },
        [activeConversation],
    );

    // Handle file upload
    const handleFileUpload = useCallback(
        (e) => {
            const file = e.target.files[0];
            if (!file || !activeConversation) return;

            // Handle file upload logic here
            console.log("Uploading file:", file);

            // You would typically upload to a server and then send the URL
        },
        [activeConversation],
    );

    // Filter conversations based on search
    const filteredConversations = conversations.filter((conv) => {
        const otherUser = conv.participants.find(
            (p) => p.id !== currentUser?.id,
        );
        return otherUser?.name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase());
    });

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#0F172A] to-[#0B1120]">
            <Navbar />

            <div className="flex-1 max-w-7xl mx-auto w-full p-4">
                <div className="h-[calc(100vh-120px)] bg-[#14184B]/30 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden flex">
                    {/* Sidebar - Conversations List */}
                    <div
                        className={`${showSidebar ? "flex" : "hidden"} md:flex flex-col w-full md:w-80 border-r border-white/10 bg-[#0F172A]/50`}
                    >
                        {/* Search */}
                        <div className="p-4 border-b border-white/10">
                            <div className="relative">
                                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm" />
                                <input
                                    type="text"
                                    placeholder="Search conversations..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white placeholder-white/40 focus:outline-none focus:border-blue-500/50"
                                />
                            </div>
                        </div>

                        {/* Conversations */}
                        <div className="flex-1 overflow-y-auto">
                            {conversationsLoading
                                ? // Loading skeletons
                                  [...Array(5)].map((_, i) => (
                                      <div
                                          key={i}
                                          className="p-4 border-b border-white/5"
                                      >
                                          <div className="flex items-center gap-3">
                                              <div className="w-12 h-12 rounded-full bg-white/5 animate-pulse" />
                                              <div className="flex-1">
                                                  <div className="h-4 bg-white/5 rounded w-3/4 mb-2 animate-pulse" />
                                                  <div className="h-3 bg-white/5 rounded w-1/2 animate-pulse" />
                                              </div>
                                          </div>
                                      </div>
                                  ))
                                : filteredConversations.map((conversation) => {
                                      const otherUser =
                                          conversation.participants.find(
                                              (p) => p.id !== currentUser?.id,
                                          );
                                      const isOnline = onlineUsers.has(
                                          otherUser?.id,
                                      );
                                      const isTyping =
                                          typingUsers[conversation.id]
                                              ?.isTyping;

                                      return (
                                          <button
                                              key={conversation.id}
                                              onClick={() => {
                                                  setActiveConversation(
                                                      conversation,
                                                  );
                                                  if (isMobileView)
                                                      setShowSidebar(false);
                                              }}
                                              className={`w-full p-4 flex items-start gap-3 hover:bg-white/5 transition-colors border-b border-white/5 ${
                                                  activeConversation?.id ===
                                                  conversation.id
                                                      ? "bg-blue-600/20"
                                                      : ""
                                              }`}
                                          >
                                              <div className="relative">
                                                  {otherUser?.avatar ? (
                                                      <img
                                                          src={otherUser.avatar}
                                                          alt={otherUser.name}
                                                          className="w-12 h-12 rounded-full object-cover"
                                                      />
                                                  ) : (
                                                      <FaUserCircle className="w-12 h-12 text-white/40" />
                                                  )}
                                                  <div
                                                      className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#0F172A] ${
                                                          isOnline
                                                              ? "bg-green-500"
                                                              : "bg-gray-500"
                                                      }`}
                                                  />
                                              </div>

                                              <div className="flex-1 min-w-0">
                                                  <div className="flex justify-between items-center mb-1">
                                                      <h3 className="text-white font-medium truncate">
                                                          {otherUser?.name ||
                                                              "Unknown User"}
                                                      </h3>
                                                      {conversation.last_message && (
                                                          <span className="text-xs text-white/40">
                                                              {new Date(
                                                                  conversation
                                                                      .last_message
                                                                      .created_at,
                                                              ).toLocaleTimeString(
                                                                  [],
                                                                  {
                                                                      hour: "2-digit",
                                                                      minute: "2-digit",
                                                                  },
                                                              )}
                                                          </span>
                                                      )}
                                                  </div>

                                                  <div className="flex justify-between items-center">
                                                      <p className="text-sm text-white/60 truncate">
                                                          {isTyping ? (
                                                              <span className="text-blue-400">
                                                                  Typing...
                                                              </span>
                                                          ) : (
                                                              conversation
                                                                  .last_message
                                                                  ?.content ||
                                                              "No messages yet"
                                                          )}
                                                      </p>
                                                      {conversation.unread_count >
                                                          0 && (
                                                          <span className="px-2 py-0.5 bg-blue-600 rounded-full text-xs text-white">
                                                              {
                                                                  conversation.unread_count
                                                              }
                                                          </span>
                                                      )}
                                                  </div>
                                              </div>
                                          </button>
                                      );
                                  })}
                        </div>
                    </div>

                    {/* Main Chat Area */}
                    <div
                        className={`flex-1 flex flex-col ${!showSidebar ? "flex" : "hidden"} md:flex`}
                    >
                        {activeConversation ? (
                            <>
                                {/* Chat Header */}
                                <div className="p-4 border-b border-white/10 bg-[#0F172A]/30 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        {isMobileView && (
                                            <button
                                                onClick={() =>
                                                    setShowSidebar(true)
                                                }
                                                className="mr-2 text-white/60 hover:text-white"
                                            >
                                                ←
                                            </button>
                                        )}

                                        <div className="relative">
                                            {activeConversation.participants.find(
                                                (p) => p.id !== currentUser?.id,
                                            )?.avatar ? (
                                                <img
                                                    src={
                                                        activeConversation.participants.find(
                                                            (p) =>
                                                                p.id !==
                                                                currentUser?.id,
                                                        )?.avatar
                                                    }
                                                    alt=""
                                                    className="w-10 h-10 rounded-full object-cover"
                                                />
                                            ) : (
                                                <FaUserCircle className="w-10 h-10 text-white/40" />
                                            )}
                                            <div
                                                className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#0F172A] ${
                                                    onlineUsers.has(
                                                        activeConversation.participants.find(
                                                            (p) =>
                                                                p.id !==
                                                                currentUser?.id,
                                                        )?.id,
                                                    )
                                                        ? "bg-green-500"
                                                        : "bg-gray-500"
                                                }`}
                                            />
                                        </div>

                                        <div>
                                            <h2 className="text-white font-semibold">
                                                {
                                                    activeConversation.participants.find(
                                                        (p) =>
                                                            p.id !==
                                                            currentUser?.id,
                                                    )?.name
                                                }
                                            </h2>
                                            <p className="text-xs text-white/40">
                                                {onlineUsers.has(
                                                    activeConversation.participants.find(
                                                        (p) =>
                                                            p.id !==
                                                            currentUser?.id,
                                                    )?.id,
                                                )
                                                    ? "Online"
                                                    : "Offline"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <button className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition">
                                            <FaPhone />
                                        </button>
                                        <button className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition">
                                            <FaVideo />
                                        </button>
                                        <button className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition">
                                            <FaEllipsisV />
                                        </button>
                                    </div>
                                </div>

                                {/* Messages Area */}
                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                    {messagesLoading
                                        ? // Loading skeleton
                                          [...Array(3)].map((_, i) => (
                                              <div
                                                  key={i}
                                                  className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}
                                              >
                                                  <div
                                                      className={`w-2/3 h-16 bg-white/5 rounded-lg animate-pulse`}
                                                  />
                                              </div>
                                          ))
                                        : messages.map((message, index) => {
                                              const isOwn =
                                                  message.sender_id ===
                                                  currentUser?.id;
                                              const showAvatar =
                                                  index === 0 ||
                                                  messages[index - 1]
                                                      ?.sender_id !==
                                                      message.sender_id;

                                              return (
                                                  <div
                                                      key={message.id}
                                                      className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                                                  >
                                                      <div
                                                          className={`flex gap-2 max-w-[70%] ${isOwn ? "flex-row-reverse" : ""}`}
                                                      >
                                                          {!isOwn &&
                                                              showAvatar && (
                                                                  <div className="flex-shrink-0 mt-auto">
                                                                      {message
                                                                          .sender
                                                                          ?.avatar ? (
                                                                          <img
                                                                              src={
                                                                                  message
                                                                                      .sender
                                                                                      .avatar
                                                                              }
                                                                              alt=""
                                                                              className="w-8 h-8 rounded-full object-cover"
                                                                          />
                                                                      ) : (
                                                                          <FaUserCircle className="w-8 h-8 text-white/40" />
                                                                      )}
                                                                  </div>
                                                              )}

                                                          <div>
                                                              <div
                                                                  className={`rounded-2xl px-4 py-2 ${
                                                                      isOwn
                                                                          ? "bg-blue-600 text-white rounded-br-none"
                                                                          : "bg-white/10 text-white rounded-bl-none"
                                                                  }`}
                                                              >
                                                                  <p className="text-sm">
                                                                      {
                                                                          message.content
                                                                      }
                                                                  </p>
                                                              </div>

                                                              <div
                                                                  className={`flex items-center gap-1 mt-1 text-xs ${
                                                                      isOwn
                                                                          ? "justify-end"
                                                                          : "justify-start"
                                                                  }`}
                                                              >
                                                                  <span className="text-white/40">
                                                                      {new Date(
                                                                          message.created_at,
                                                                      ).toLocaleTimeString(
                                                                          [],
                                                                          {
                                                                              hour: "2-digit",
                                                                              minute: "2-digit",
                                                                          },
                                                                      )}
                                                                  </span>
                                                                  {isOwn && (
                                                                      <IoMdCheckmarkCircle
                                                                          className={`text-sm ${
                                                                              message.read
                                                                                  ? "text-blue-400"
                                                                                  : "text-white/40"
                                                                          }`}
                                                                      />
                                                                  )}
                                                              </div>
                                                          </div>
                                                      </div>
                                                  </div>
                                              );
                                          })}

                                    {/* Typing indicator */}
                                    {typingUsers[activeConversation.id]
                                        ?.isTyping && (
                                        <div className="flex justify-start">
                                            <div className="bg-white/10 rounded-2xl px-4 py-3 rounded-bl-none">
                                                <div className="flex gap-1">
                                                    <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce" />
                                                    <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                                                    <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Message Input */}
                                <div className="p-4 border-t border-white/10 bg-[#0F172A]/30">
                                    <form
                                        onSubmit={handleSendMessage}
                                        className="flex items-end gap-2"
                                    >
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleFileUpload}
                                            className="hidden"
                                            accept="image/*"
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                fileInputRef.current?.click()
                                            }
                                            className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition"
                                        >
                                            <FaImage />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowEmojiPicker(
                                                    !showEmojiPicker,
                                                )
                                            }
                                            className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-lg transition"
                                        >
                                            <FaSmile />
                                        </button>

                                        <div className="flex-1 relative">
                                            <textarea
                                                value={newMessage}
                                                onChange={handleTyping}
                                                onKeyDown={(e) => {
                                                    if (
                                                        e.key === "Enter" &&
                                                        !e.shiftKey
                                                    ) {
                                                        e.preventDefault();
                                                        handleSendMessage(e);
                                                    }
                                                }}
                                                placeholder="Type a message..."
                                                rows="1"
                                                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/40 focus:outline-none focus:border-blue-500/50 resize-none max-h-32"
                                                style={{ minHeight: "40px" }}
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={!newMessage.trim()}
                                            className={`p-2 rounded-lg transition ${
                                                newMessage.trim()
                                                    ? "bg-blue-600 text-white hover:bg-blue-700"
                                                    : "bg-white/5 text-white/40 cursor-not-allowed"
                                            }`}
                                        >
                                            <FaPaperPlane />
                                        </button>
                                    </form>
                                </div>
                            </>
                        ) : (
                            // No conversation selected
                            <div className="flex-1 flex items-center justify-center">
                                <div className="text-center">
                                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-blue-600/20 flex items-center justify-center">
                                        <FaPaperPlane className="text-blue-400 text-3xl transform rotate-45" />
                                    </div>
                                    <h3 className="text-white text-xl font-semibold mb-2">
                                        Select a conversation
                                    </h3>
                                    <p className="text-white/60">
                                        Choose a chat from the sidebar to start
                                        messaging
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

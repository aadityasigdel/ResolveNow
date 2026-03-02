import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

const API_URL = "http://localhost:3000";

export function useChatSocket(
    token,
    currentUserId,
    activeConversation,
    onMessage
) {
    const socketRef = useRef(null);

    useEffect(() => {
        if (!token) return;

        const socket = io(API_URL, {
            auth: { token },
            query: { userId: currentUserId },
        });

        socketRef.current = socket;

        // Join user room (optional for private events)
        if (currentUserId) {
            socket.emit("join", currentUserId);
        }

        // Join conversation room when active
        if (activeConversation?.id) {
            socket.emit("join-conversation", activeConversation.id);
        }

        socket.on("new-message", (message) => {
            if (message.conversation_id === activeConversation?.id) {
                onMessage(message);
            }
        });

        return () => socket.disconnect();
    }, [token, currentUserId, activeConversation, onMessage]);

    const send = (event, data) => {
        socketRef.current?.emit(event, data);
    };

    return { send };
}
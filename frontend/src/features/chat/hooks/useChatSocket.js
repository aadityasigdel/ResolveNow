import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const API_URL = (import.meta.env.VITE_API_BASE_URL || "")
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");

export function useChatSocket(
    token,
    currentUserId,
    activeConversation,
    onMessage
) {
    const [socket, setSocket] = useState(null);
    const onMessageRef = useRef(onMessage);

    useEffect(() => {
        onMessageRef.current = onMessage;
    }, [onMessage]);


    useEffect(() => {
        if (!token) return;

        const s = io(API_URL, {
            auth: { token },
            query: { userId: currentUserId },
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionAttempts: 10,
            reconnectionDelay: 500,
        });

        setSocket(s);

        if (currentUserId) {
            s.emit("join", currentUserId);
        }

        return () => {
            s.disconnect();
            setSocket(null);
        };
    }, [token, currentUserId]);

    useEffect(() => {
        if (!socket || !activeConversation?.id) return;

        socket.emit("join-conversation", activeConversation.id);

        const handleNewMessage = (message) => {
            if (Number(message.conversation_id) === Number(activeConversation.id)) {
                if (onMessageRef.current) {
                    onMessageRef.current(message);
                }
            }
        };

        socket.on("new-message", handleNewMessage);

        return () => {
            socket.off("new-message", handleNewMessage);
        };
    }, [socket, activeConversation?.id]);

    const send = (event, data) => {
        socket?.emit(event, data);
    };

    return { send };
}
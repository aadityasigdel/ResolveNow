import { api } from "./apiClient";

export const chatService = {
    getConversations: async () => {
        return await api.get("/chat/conversations");
    },

    getMessages: async (conversationId) => {
        return await api.get(`/chat/messages/${conversationId}`);
    },

    sendMessage: async (messageData) => {
        return await api.post("/chat/messages", messageData);
    },

    startConversation: async (receiverId) => {
        return await api.post("/chat/conversations", { receiverId });
    },

    getOrganizations: async () => {
        return await api.get("/chat/organizations");
    },
};

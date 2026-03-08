const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const {
    CreateConversation,
    GetConversations,
    GetMessages,
    SendMessage,
    GetOrganizations,
} = require("../controllers/Chat");

const { asyncHandler } = require("../utils/asyncHandler");
const { ApiResponse } = require("../utils/ApiResponse");
const { ApiError } = require("../utils/ApiError");

// GET CONVERSATIONS
router.get("/conversations", authenticateToken, asyncHandler(async (req, res) => {
    const userId = req.user.user_id || req.user.id;
    const conversations = await GetConversations(userId);

    return res.status(200).json(
        new ApiResponse(200, conversations, "Conversations fetched successfully")
    );
}));

// CREATE CONVERSATION
router.post("/conversations", authenticateToken, asyncHandler(async (req, res) => {
    const { receiverId } = req.body;
    if (!receiverId) {
        throw new ApiError(400, "Receiver ID is required");
    }

    const senderId = req.user.user_id || req.user.id;
    const conversation = await CreateConversation(senderId, receiverId);

    return res.status(201).json(
        new ApiResponse(201, conversation, "Conversation established")
    );
}));

// GET MESSAGES
router.get("/messages/:conversationId", authenticateToken, asyncHandler(async (req, res) => {
    const { conversationId } = req.params;
    if (!conversationId) {
        throw new ApiError(400, "Conversation ID is required");
    }

    const messages = await GetMessages(conversationId);

    return res.status(200).json(
        new ApiResponse(200, messages, "Messages fetched successfully")
    );
}));

// SEND MESSAGE
router.post("/messages", authenticateToken, asyncHandler(async (req, res) => {
    const { conversationId, content, type } = req.body;

    if (!conversationId || !content) {
        throw new ApiError(400, "Conversation ID and content are required");
    }

    const senderId = req.user.user_id || req.user.id;

    const message = await SendMessage(
        {
            conversationId,
            senderId,
            content,
            type: type || "text",
        },
        req
    );

    return res.status(201).json(
        new ApiResponse(201, message, "Message sent successfully")
    );
}));

// GET ORGANIZATIONS
router.get("/organizations", authenticateToken, asyncHandler(async (req, res) => {
    const organizations = await GetOrganizations();

    return res.status(200).json(
        new ApiResponse(200, organizations, "Organizations fetched successfully")
    );
}));

module.exports = router;
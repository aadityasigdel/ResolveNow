const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const {
    createConversation,
    getConversations,
    getMessages,
    sendMessage,
    getOrganizations,
} = require("../controllers/Chat");

const { asyncHandler } = require("../utils/asyncHandler");
const { ApiResponse } = require("../utils/ApiResponse");
const { ApiError } = require("../utils/ApiError");

// Get conversation
router.get("/conversations", authenticateToken, asyncHandler(async (req, res) => {
    const userId = req.user.user_id || req.user.id;
    const conversations = await getConversations(userId);

    return res.status(200).json(
        new ApiResponse(200, conversations, "Conversations fetched successfully")
    );
}));

// Create a conversation
router.post("/conversations", authenticateToken, asyncHandler(async (req, res) => {
    const { receiverId } = req.body;
    if (!receiverId) {
        throw new ApiError(400, "Receiver ID is required");
    }

    const senderId = req.user.user_id || req.user.id;
    const conversation = await createConversation(senderId, receiverId);

    return res.status(201).json(
        new ApiResponse(201, conversation, "Conversation established")
    );
}));

// Get messages
router.get("/messages/:conversationId", authenticateToken, asyncHandler(async (req, res) => {
    const { conversationId } = req.params;
    if (!conversationId) {
        throw new ApiError(400, "Conversation ID is required");
    }

    const messages = await getMessages(conversationId);

    return res.status(200).json(
        new ApiResponse(200, messages, "Messages fetched successfully")
    );
}));

const { createUploadMiddleware } = require("../middleware/uploadSecurity");

const uploadChatImage = createUploadMiddleware("image", {
    required: false,
    maxDimension: 2048,
    limitErrorMessage: "Image must be 5MB or smaller",
});

// Send message
router.post("/messages", authenticateToken, uploadChatImage, asyncHandler(async (req, res) => {
    const { conversationId, content, type } = req.body;

    if (!conversationId) {
        throw new ApiError(400, "Conversation ID is required");
    }

    if (!content && !req.file) {
        throw new ApiError(400, "Message content or image is required");
    }

    const senderId = req.user.user_id || req.user.id;

    const message = await sendMessage(
        {
            conversationId,
            senderId,
            content: content || null,
            type: req.file ? "image" : (type || "text"),
            imageData: req.file ? req.file.buffer : null
        },
        req
    );

    return res.status(201).json(
        new ApiResponse(201, message, "Message sent successfully")
    );
}));

// Get all organizations
router.get("/organizations", authenticateToken, asyncHandler(async (req, res) => {
    const organizations = await getOrganizations();

    return res.status(200).json(
        new ApiResponse(200, organizations, "Organizations fetched successfully")
    );
}));

module.exports = router;
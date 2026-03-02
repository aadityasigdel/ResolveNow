const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const {
    GetConversations,
    GetMessages,
    SendMessage,
    GetOrganizations,
} = require("../controllers/Chat");

// conversations
router.get("/conversations", authenticateToken, async (req, res) => {
    try {
        const result = await GetConversations(req.user.id);
        res.json({ success: true, data: result.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: "Failed to load conversations" });
    }
});

// messages
router.get("/messages/:conversationId", authenticateToken, async (req, res) => {
    try {
        const result = await GetMessages(req.params.conversationId);
        res.json({ success: true, data: result.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: "Failed to load messages" });
    }
});

// send message
router.post("/messages", authenticateToken, async (req, res) => {
    try {
        const { conversationId, content, type } = req.body;
        const senderId = req.user.id;

     
        const result = await SendMessage(
            {
                conversationId,
                senderId,
                content,
                type,
            },
            req
        );

        res.json({ success: true, data: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: "Failed to send message" });
    }
});

// organizations
router.get("/organizations", authenticateToken, async (req, res) => {
    try {
        const result = await GetOrganizations();
        res.json({ success: true, data: result.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: "Failed to load organizations" });
    }
});

module.exports = router;
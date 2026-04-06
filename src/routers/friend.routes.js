const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");

const { sendFriendRequest } = require("../controllers/Friend/SendRequest");
const { acceptFriendRequest } = require("../controllers/Friend/AcceptRequest");
const {
    declineFriendRequest,
} = require("../controllers/Friend/DeclineRequest");
const { getFriends } = require("../controllers/Friend/AllFriend");
const { removeFriend } = require("../controllers/Friend/RemoveFriend");

const { getPendingRequests } = require("../controllers/Friend/PendingRequest");
const { getSentRequests } = require("../controllers/Friend/SentRequest");
const { searchUsers } = require("../controllers/Friend/SearchUser");

// List all friends
router.get("/list", authenticateToken, async (req, res) => {
    const data = await getFriends(req.user.user_id);
    res.json({ success: true, data });
});

// Send friend request
router.post("/request", authenticateToken, async (req, res) => {
    const result = await sendFriendRequest(
        req.user.user_id,
        req.body.receiverId,
    );
    res.json(result);
});

// Accept friend request
router.post("/accept", authenticateToken, async (req, res) => {
    const result = await acceptFriendRequest(
        req.body.senderId,
        req.user.user_id,
    );
    res.json(result);
});

// DECLINE
router.post("/decline", authenticateToken, async (req, res) => {
    const result = await declineFriendRequest(
        req.body.senderId,
        req.user.user_id,
    );
    res.json(result);
});

// REMOVE FRIEND
router.post("/remove", authenticateToken, async (req, res) => {
    const result = await removeFriend(
        req.user.user_id,
        req.body.friendId,
    );
    res.json(result);
});

// PENDING (Received)
router.get("/pending", authenticateToken, async (req, res) => {
    const data = await getPendingRequests(req.user.user_id);
    res.json(data);
});

// SENT
router.get("/sent", authenticateToken, async (req, res) => {
    const data = await getSentRequests(req.user.user_id);
    res.json(data);
});

// SEARCH
router.get("/search", authenticateToken, async (req, res) => {
    try {
        const searchQuery = req.query.q;
        
        // Validate query parameter
        if (!searchQuery || typeof searchQuery !== "string" || searchQuery.trim().length < 2) {
            return res.status(400).json({ 
                success: false, 
                message: "Search query must be at least 2 characters",
                data: []
            });
        }

        const data = await searchUsers(searchQuery);
        res.json({ success: true, data });
    } catch (err) {
        console.error("Search route error:", err.stack);
        res.status(500).json({ 
            success: false, 
            message: err.message || "Search failed",
            error: process.env.NODE_ENV === "development" ? err.stack : undefined
        });
    }
});
module.exports = router;

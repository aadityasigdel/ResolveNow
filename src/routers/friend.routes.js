const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");

const { SendFriendRequest } = require("../controllers/Friend/SendRequest");
const { AcceptFriendRequest } = require("../controllers/Friend/AcceptRequest");
const {
    DeclineFriendRequest,
} = require("../controllers/Friend/DeclineRequest");
const { GetFriends } = require("../controllers/Friend/AllFriend");
const { RemoveFriend } = require("../controllers/Friend/RemoveFriend");

const { GetPendingRequests } = require("../controllers/Friend/PendingRequest");
const { GetSentRequests } = require("../controllers/Friend/SentRequest");
const { SearchUsers } = require("../controllers/Friend/SearchUser");

// List all friends
router.get("/list", authenticateToken, async (req, res) => {
    const data = await GetFriends(req.user.user_id);
    res.json({ success: true, data });
});

// Send friend request
router.post("/request", authenticateToken, async (req, res) => {
    const result = await SendFriendRequest(
        req.user.user_id,
        req.body.receiverId,
    );
    res.json(result);
});

// Accept friend request
router.post("/accept", authenticateToken, async (req, res) => {
    const result = await AcceptFriendRequest(
        req.body.senderId,
        req.user.user_id,
    );
    res.json(result);
});

// DECLINE
router.post("/decline", authenticateToken, async (req, res) => {
    const result = await DeclineFriendRequest(
        req.body.senderId,
        req.user.user_id,
    );
    res.json(result);
});

// REMOVE FRIEND
router.post("/remove", authenticateToken, async (req, res) => {
    const result = await RemoveFriend(
        req.user.user_id,
        req.body.friendId,
    );
    res.json(result);
});

// PENDING (Received)
router.get("/pending", authenticateToken, async (req, res) => {
    const data = await GetPendingRequests(req.user.user_id);
    res.json(data);
});

// SENT
router.get("/sent", authenticateToken, async (req, res) => {
    const data = await GetSentRequests(req.user.user_id);
    res.json(data);
});

// SEARCH
router.get("/search", authenticateToken, async (req, res) => {
    try {
        const data = await SearchUsers(req.query.q);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: "Search failed" });
    }
});
module.exports = router;

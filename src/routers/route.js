const express = require('express');
const route = express.Router();

const { SendFriendRequest } = require('../controllers/Friend/SendRequest.js');
const { AcceptFriendRequest } = require('../controllers/Friend/AcceptRequest.js');
const { DeclineFriendRequest } = require('../controllers/Friend/DeclineRequest.js');
const { GetFriends } = require('../controllers/Friend/AllFriend.js');
const { GetPendingRequests } = require('../controllers/Friend/PendingRequest.js');
const { SearchUsers } = require('../controllers/Friend/SearchUser.js')


const authenticateToken = require('../middleware/auth.js');

const { GetAllUsers, GetUserByID } = require('../controllers/User.js');
const { GetPostByFeed } = require('../controllers/Post.js');

const { ToggleVote } = require("../controllers/Vote.js")
const { CreateFeedback } = require("../controllers/Feedback.js")
const { EditProfile } = require("../controllers/EditProfile.js")

const { ResolveComplaint } = require("../controllers/ComplaintManagement/ResolveComplaint.js")
const { GetAllComplaints } = require('../controllers/ComplaintManagement/Complaint.js');
const { ReportComplaint } = require('../controllers/ComplaintManagement/ReportComplaint.js');
const { DeclineReport } = require("../controllers/ComplaintManagement/DeclineComplaint.js")
const { createComplaint } = require("../controllers/ComplaintManagement/createComplaint.js")

const { GetNotificationByUserID } = require("../controllers/Notification/Notify.js")


// GET ALL USERS
route.get('/getallusers', authenticateToken, async (req, res) => {
    try {
        const users = await GetAllUsers();
        res.status(200).json({ success: true, data: users });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});


// GET  USERS with ID
route.get('/getuser/:id', authenticateToken, async (req, res) => {
    const userid = Number(req.params.id);

    if (!Number.isInteger(userid)) {
        return res.status(400).json({
            success: false,
            error: 'Invalid user ID'
        });
    }

    try {
        const user = await GetUserByID(userid);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (err) {
        console.error('Database query failed:', err);
        res.status(500).json({
            success: false,
            error: 'Database error'
        });
    }
});


//GET ALL COMPLAINTS
route.get('/getallcomplaints', authenticateToken, async (req, res) => {
    try {
        const complaint = await GetAllComplaints();
        res.status(200).json({ success: true, data: complaint });

    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
});

route.post('/complaint/create', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.user_id;

        const complaintData = {
            ...req.body,
            user_id: userId
        };

        const result = await createComplaint(complaintData);

        res.status(201).json({
            success: true,
            data: result
        });
    } catch (err) {
        console.error("Create complaint error:", err);
        res.status(500).json({
            success: false,
            error: "Failed to create complaint"
        });
    }
});

//GET ALL POST
route.get('/getFeed', authenticateToken, async (req, res) => {
    try {
        const post = await GetPostByFeed();
        res.status(200).json({ success: true, data: post });
    } catch (err) {
        res.status(500).json({ success: false, error: "Database error" });
    }
});


//For vote
route.post("/vote", authenticateToken, async (req, res) => {
    try {
        const { complaintId } = req.body;
        const userId = req.user.user_id;

        if (!complaintId) {
            return res.status(400).json({ message: "complaintId required" });
        }

        const result = await ToggleVote(complaintId, userId);

        res.status(200).json(result);
    } catch (err) {
        console.error("Vote route error:", err);
        res.status(500).json({ message: "Server error" });
    }
});


//for feedback
route.post('/feedback', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.user_id;
        const complaintId = req.body.complaintId ? Number(req.body.complaintId) : null;
        const organizationId = req.body.organizationId ? Number(req.body.organizationId) : null;
        const rating = req.body.rating ? Number(req.body.rating) : null;
        const comment = req.body.comment || null;

        const result = await CreateFeedback(
            userId,
            complaintId,
            organizationId,
            rating,
            comment
        );

        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});


// Edit user profile
route.put('/editProfile', authenticateToken, async (req, res) => {
    const userId = req.user.user_id;
    const profileData = req.body;

    try {
        const result = await EditProfile(userId, profileData);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//get all Friends
route.get('/friend/list', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.user_id;

        const friends = await GetFriends(userId);

        res.status(200).json({
            success: true,
            data: friends
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

route.get("/users/search", authenticateToken, async (req, res) => {
    try {
        const query = req.query.q;
        const userID = req.user.user_id;

        const users = await SearchUsers(query, userID);
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: "Search failed" });
    }
});


//friend request send
route.post('/friend/request', authenticateToken, async (req, res) => {
    try {
        const senderId = req.user.user_id;
        const { receiverId } = req.body;
        if (!receiverId || isNaN(receiverId)) {
            return res.status(400).json({
                success: false,
                error: "Valid receiverId required"
            });
        }
        const result = await SendFriendRequest(senderId, receiverId);
        res.status(200).json({
            success: true,
            data: result
        });

    } catch (err) {
        res.status(500).json({ success: false, error: err.message });

    }
});


//friend request pending
route.get('/friend/pending', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.user_id;

        const pending = await GetPendingRequests(userId);

        res.json(pending);
    } catch (err) {
        console.error("Pending error:", err);
        res.status(500).json({ error: err.message });
    }
});


// Friend request accept
route.post('/friend/accept', authenticateToken, async (req, res) => {
    try {
        const receiverId = Number(req.user.user_id);
        const senderId = Number(req.body.senderId);


        if (!receiverId || !senderId || isNaN(receiverId) || isNaN(senderId)) {
            return res.status(400).json({
                success: false,
                error: "Valid senderId and receiverId required"
            });
        }

        const result = await AcceptFriendRequest(senderId, receiverId);
        res.json(result);
    } catch (err) {
        console.error("ACCEPT ERROR:", err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// Friend request decline
route.post('/friend/decline', authenticateToken, async (req, res) => {
    try {
        const receiverId = Number(req.user.user_id);
        const senderId = Number(req.body.senderId);


        if (!receiverId || !senderId || isNaN(receiverId) || isNaN(senderId)) {
            return res.status(400).json({
                success: false,
                error: "Valid senderId and receiverId required"
            });
        }

        const result = await DeclineFriendRequest(senderId, receiverId);
        res.json(result);
    } catch (err) {
        console.error("DECLINE ERROR:", err);
        res.status(500).json({ success: false, error: err.message });
    }
});


//complaint as resolved
route.post('/complaint/resolve', authenticateToken, async (req, res) => {
    try {
        const { complaintId } = req.body;
        if (!complaintId || isNaN(complaintId)) {
            return res.status(400).json({ success: false, error: "Valid complaintId required" });
        }

        const result = await ResolveComplaint(complaintId);
        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });

    }
});


//complaint post
route.post('/complaint/report', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { complaintId, organizationId } = req.body;
        if (!complaintId || !organizationId) {
            return res.status(400).json({ success: false, error: "complaintId and organizationId required" });
        }


        const result = await ReportComplaint(
            complaintId,
            organizationId,
            userId
        );

        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });

    }
});

//complaint decline
route.post('/complaint/report/decline', authenticateToken, async (req, res) => {
    try {
        const { reportId, reason } = req.body;
        const result = await DeclineReport(reportId, reason);
        res.json(result);
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });

    }
});

//Notification
route.get('/notification/list', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.user_id;


        if (!userId || isNaN(userId)) {
            return res.status(400).json({
                success: false,
                error: "Valid userId required"
            });
        }

        const notifications = await GetNotificationByUserID(userId);

        res.status(200).json({
            success: true,
            data: notifications
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

// TEST ROUTE
route.get('/', (req, res) => {
    res.send("connected");
});

module.exports = route;

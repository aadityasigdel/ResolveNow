const express = require('express');
const route = express.Router();

const authenticateToken = require('../middleware/auth.js');

const { GetAllUsers, GetUserByID } = require('../controllers/User.js');
const { GetAllComplaints } = require('../controllers/ComplaintManagement/Complaint.js');
const { GetPostByFeed } = require('../controllers/Post.js');

const {IncreaseVote} = require("../controllers/Vote.js")
const {CreateFeedback} = require("../controllers/Feedback.js")
const {EditProfile} = require("../controllers/EditProfile.js")


// GET ALL USERS
route.get('/getallusers', authenticateToken, async (req, res) => {
    try {
        const users = await GetAllUsers();
        res.json(users);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});


// GET  USERS with ID
route.get('/getuser/:id', authenticateToken, async (req, res) => {
    const userid = req.params.id;

    if (isNaN(userid)) {
        return res.status(400).json({ success: false, error: 'Invalid user ID' });
    }

    try {
        const user = await GetUserByID(userid);
        if (user.length === 0) {
            return res.status(404).json({ success: false, error: 'User not found' });
        }
        res.status(200).json({ success: true, data: user[0] });
    } catch (err) {
        console.error('Database query failed:', err);
        res.status(500).json({ success: false, error: 'Database error' });
    }
});


//GET ALL COMPLAINTS
route.get('/getallcomplaints', authenticateToken, async (req, res) => {
    const complaint = await GetAllComplaints();
    res.json(complaint);
});


//GET ALL POST
route.get('/getFeed', authenticateToken, async (req, res) => {
    const post = await GetPostByFeed();
    res.json(post);
});

//For vote
route.post('/vote', async (req, res) => {
    const { complaintId, userId } = req.body;
    try {
        const result = await IncreaseVote(complaintId, userId);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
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

// TEST ROUTE
route.get('/', (req, res) => {
    res.send("connected");
});

module.exports = route;

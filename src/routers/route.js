const express = require('express');
const route = express.Router();
const { GetAllUsers, GetUserByID } = require('../controllers/User.js');
const { GetAllComplaints } = require('../controllers/complaint.js');
const { GetAllPost } = require('../controllers/Post.js');

// Get all users
route.get('/getallusers', async (req, res) => {
    try {
        const users = await GetAllUsers();
        res.json(users);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
});

// Get user by ID
route.get('/getuser/:id', async (req, res) => {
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

route.get('/getallcomplaints', async (req, res) => {
    const complaint = await GetAllComplaints();
    res.json(complaint);

});

route.get('/getallpost', async (req, res) => {
    const complaint = await GetAllPost();
    res.json(complaint);

})




route.get('/', (req, res) => {
    res.send("connected");
});

module.exports = route;

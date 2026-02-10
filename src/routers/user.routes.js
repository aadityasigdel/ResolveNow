const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");

const { GetAllUsers, GetUserByID } = require("../controllers/User");
const { EditProfile } = require("../controllers/EditProfile");

// GET ALL USERS
router.get("/all", authenticateToken, async (req, res) => {
    try {
        const users = await GetAllUsers();
        res.json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
});

// GET USER BY ID
router.get("/:id", authenticateToken, async (req, res) => {
    const userId = Number(req.params.id);
    if (isNaN(userId)) return res.status(400).json({ error: "Invalid ID" });

    const user = await GetUserByID(userId);
    res.json({ success: true, data: user });
});

// EDIT PROFILE
router.put("/edit", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.user_id;
        const result = await EditProfile(userId, req.body);
        res.json(result);
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: "Update failed" });
    }
});


module.exports = router;

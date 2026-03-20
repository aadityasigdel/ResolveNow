const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const pool = require("../db");

const { GetAllUsers, GetUserByID } = require("../controllers/User");
const { EditProfile } = require("../controllers/EditProfile");
const { ChangePassword } = require("../controllers/Auth/ChangePassword");
const { getAllReports } = require("../controllers/Admin/ReportGeneration");
const multer = require("multer");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, 
    },
});


// GET ALL USERS
router.get("/all", authenticateToken, async (req, res) => {
    try {
        const users = await GetAllUsers();
        res.json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
});
// GET ALL REPORTS 
router.get("/reports", authenticateToken, async (req, res) => {
    try {
        const reports = await getAllReports();
        res.json({ success: true, snapshots: reports });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch reports" });
    }
});

// GET USER BY ID
router.get("/:id", authenticateToken, async (req, res) => {
    try {
        const userId = Number(req.params.id);

        if (isNaN(userId)) {
            return res.status(400).json({ error: "Invalid ID" });
        }

        const user = await GetUserByID(userId);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Remove avatar from this response to keep it light
        if (user.avatar) {
             delete user.avatar;
             user.has_avatar = true;
        }

        res.json({
            success: true,
            data: user,
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch user" });
    }
});

// IMAGE STREAM FOR AVATARS
router.get("/:id/avatar", async (req, res) => {
    try {
        const userId = Number(req.params.id);
        const result = await pool.query(
            "SELECT avatar FROM users WHERE user_id = $1",
            [userId]
        );

        if (result.rows.length === 0 || !result.rows[0].avatar) {
            return res.status(404).send("Not found");
        }

        const avatar = result.rows[0].avatar;
        
        // Check if it's already a URL (e.g. from Google) or raw bytes
        // If stored as bytes in the table, result.rows[0].avatar is a Buffer
        res.set("Content-Type", "image/jpeg"); // Default to jpeg
        res.send(avatar);
    } catch (err) {
        res.status(500).send("Error");
    }
});


// EDIT PROFILE
router.put(
    "/edit",
    authenticateToken,
    upload.single("avatar"),
    async (req, res) => {
        try {
            const userId = req.user.user_id;

            const result = await EditProfile(userId, {
                name: req.body.name,
                contactNumber: req.body.contactNumber,
                address: req.body.address,
                bio: req.body.bio,
                avatar: req.file ? req.file.buffer : null
            });

            res.json(result);

        } catch (err) {
            console.error(err);
            res.status(500).json({
                success: false,
                error: "Update failed"
            });
        }
    }
);

// CHANGE PASSWORD
router.put(
    "/change-password",
    authenticateToken,
    ChangePassword
);

module.exports = router;

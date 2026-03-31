const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const pool = require("../db");

const { GetAllUsers, GetUserByID, GetAllOrganizations } = require("../controllers/User");
const { EditProfile } = require("../controllers/EditProfile");
const { ChangePassword } = require("../controllers/Auth/ChangePassword");
const { getAllReports } = require("../controllers/Admin/ReportGeneration");
const multer = require("multer");


//multer for img 
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, 
    },
});


// Get all users
router.get("/all", authenticateToken, async (req, res) => {
    try {
        const users = await GetAllUsers();
        res.json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
});
// Get all reports
router.get("/reports", authenticateToken, async (req, res) => {
    try {
        const reports = await getAllReports();
        res.json({ success: true, snapshots: reports });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch reports" });
    }
});

// Get  user by ID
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

// Get  img for user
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

        res.set("Content-Type", "image/jpeg"); 
        res.send(avatar);
    } catch (err) {
        res.status(500).send("Error");
    }
});


// Edit user profile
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
                orgType: req.body.orgType,
                orgDescription: req.body.orgDescription,
                avatar: req.file ? req.file.buffer : null
            });
            
            if (result.success) {
                const updatedUser = await GetUserByID(userId);
                if (updatedUser) {
                    result.user = {
                        user_id: updatedUser.user_id,
                        name: updatedUser.name,
                        email: updatedUser.email,
                        role: updatedUser.role,
                        avatar: updatedUser.avatar
                    };
                }
            }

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

router.get("/org/all", authenticateToken, async (req, res) => {
    try {
        const users = await GetAllOrganizations();
        res.json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ error: "Database error" });
    }
});

// Change user Password
router.put(
    "/change-password",
    authenticateToken,
    ChangePassword
);

module.exports = router;

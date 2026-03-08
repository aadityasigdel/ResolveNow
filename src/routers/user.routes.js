const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");

const { GetAllUsers, GetUserByID } = require("../controllers/User");
const { EditProfile } = require("../controllers/EditProfile");
const { getAllReports } = require("../controllers/Admin/ReportGeneration");
const multer = require("multer");

const upload = multer({
    storage: multer.memoryStorage(),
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


        if (user.avatar) {
            user.avatar = user.avatar.toString("base64");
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

module.exports = router;

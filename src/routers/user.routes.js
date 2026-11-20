const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const pool = require("../db");

const { getAllUsers, getUserById, getAllOrganizations } = require("../controllers/User");
const { editProfile } = require("../controllers/EditProfile");
const { changePassword } = require("../controllers/Auth/ChangePassword");
const { getAllReports } = require("../controllers/Admin/ReportGeneration");
const { createUploadMiddleware, detectImageMime } = require("../middleware/uploadSecurity");

// Secure upload middleware for user avatars (cropped to 512x512 square, EXIF stripped)
const uploadAvatar = createUploadMiddleware("avatar", {
    required: false,
    maxDimension: 512,
    resizeToSquare: true,
    limitErrorMessage: "Avatar image is too large. Maximum file size is 5MB.",
});


// Get all users
router.get("/all", authenticateToken, async (req, res) => {
    try {
        const users = await getAllUsers();
        res.json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: "Unable to load users right now. Please try again later.",
        });
    }
});
// Get all reports
router.get("/reports", authenticateToken, async (req, res) => {
    try {
        const reports = await getAllReports();
        res.json({ success: true, snapshots: reports });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Unable to load report snapshots right now. Please try again.",
            error: "Unable to load report snapshots right now. Please try again.",
        });
    }
});

// Get  user by ID
router.get("/:id", authenticateToken, async (req, res) => {
    try {
        const userId = Number(req.params.id);

        if (isNaN(userId)) {
            return res.status(400).json({
                success: false,
                error: "Invalid user ID. Please provide a valid numeric ID.",
            });
        }

        const user = await getUserById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: "User not found.",
            });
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
        res.status(500).json({
            success: false,
            error: "Unable to fetch user details right now. Please try again later.",
        });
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
            return res.status(404).send("Avatar not found.");
        }

        const avatar = result.rows[0].avatar;
        const detectedMime = detectImageMime(avatar) || "image/jpeg";

        res.set({
            "Content-Type": detectedMime,
            "Content-Length": avatar.length,
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "public, max-age=86400",
        });
        res.send(avatar);
    } catch (err) {
        res.status(500).send("Unable to load avatar right now. Please try again later.");
    }
});


// Edit user profile
router.put(
    "/edit",
    authenticateToken,
    uploadAvatar,
    async (req, res) => {
        try {
            const userId = req.user.user_id;

            const contactNumber = typeof req.body.contactNumber === "string"
                ? req.body.contactNumber.trim()
                : "";

            if (contactNumber) {
                const phoneRegex = /^[0-9+()\-\s]{7,20}$/;
                if (!phoneRegex.test(contactNumber)) {
                    return res.status(400).json({
                        success: false,
                        message: "Contact number cannot contain letters. Use only numbers and +, -, spaces, or parentheses.",
                        error: "Please enter a valid contact number",
                    });
                }
            }

            const result = await editProfile(userId, {
                name: req.body.name,
                contactNumber,
                address: req.body.address,
                bio: req.body.bio,
                orgType: req.body.orgType,
                orgDescription: req.body.orgDescription,
                avatar: req.file ? req.file.buffer : null
            });
            
            if (result.success) {
                const updatedUser = await getUserById(userId);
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

            if (err.code === "LIMIT_FILE_SIZE") {
                return res.status(400).json({
                    success: false,
                    message: "Avatar image is too large. Maximum file size is 5MB.",
                    error: "Avatar image is too large. Maximum file size is 5MB.",
                });
            }

            res.status(500).json({
                success: false,
                message: "Unable to update profile right now. Please try again later.",
                error: "Unable to update profile right now. Please try again later.",
            });
        }
    }
);

router.get("/org/all", authenticateToken, async (req, res) => {
    try {
        const users = await getAllOrganizations();
        res.json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: "Unable to load organizations right now. Please try again later.",
        });
    }
});

// Change user Password
router.put(
    "/change-password",
    authenticateToken,
    changePassword
);

module.exports = router;

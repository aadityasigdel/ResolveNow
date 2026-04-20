const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");

const { getNotificationByUserId } = require("../controllers/Notification/Notify");
const { markAsReadById } = require("../controllers/Notification/MarkAsRead");


// Get Notifications
router.get("/list", authenticateToken, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 8;

        if (page < 1 || limit < 1 || limit > 50) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters",
            });
        }

        const result = await getNotificationByUserId(req.user.user_id, page, limit);

        res.json({
            success: true,
            ...result,          
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to load notifications right now. Please try again.",
        });
    }
});



// mark notifiaction as read
router.patch("/:id/read", authenticateToken, async (req, res) => {
    try {
        const notificationId = req.params.id;

        const updatedNotification = await markAsReadById(
            notificationId,
            req.user.user_id
        );

        if (!updatedNotification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        res.json({
            success: true,
            message: "Notification marked as read",
            data: updatedNotification,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to update notification status right now. Please try again.",
        });
    }
});

module.exports = router;
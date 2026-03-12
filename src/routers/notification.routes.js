const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");

const { GetNotificationByUserID } = require("../controllers/Notification/Notify");
const { MarkAsReadById } = require("../controllers/Notification/MarkAsRead");


// GET Notifications (paginated)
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

        const result = await GetNotificationByUserID(req.user.user_id, page, limit);

        res.json({
            success: true,
            ...result,          // data, total, page, limit, totalPages
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Server error",
        });
    }
});




router.patch("/:id/read", authenticateToken, async (req, res) => {
    try {
        const notificationId = req.params.id;

        const updatedNotification = await MarkAsReadById(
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
            message: "Server error",
        });
    }
});

module.exports = router;
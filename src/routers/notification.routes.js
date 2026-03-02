const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");

const { GetNotificationByUserID } = require("../controllers/Notification/Notify");
const { MarkAsReadById } = require("../controllers/Notification/MarkAsRead");


// GET Notifications

router.get("/list", authenticateToken, async (req, res) => {
    try {
        const data = await GetNotificationByUserID(req.user.user_id);

        res.json({
            success: true,
            data,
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
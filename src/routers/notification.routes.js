const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const { GetNotificationByUserID } = require("../controllers/Notification/Notify");

router.get("/list", authenticateToken, async (req, res) => {
    const data = await GetNotificationByUserID(req.user.user_id);
    res.json({ success: true, data });
});

module.exports = router;

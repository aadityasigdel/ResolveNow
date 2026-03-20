const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const { trending } = require("../controllers/Trends/trending");

//Get trending complaits
router.get("/", authenticateToken, async (req, res) => {
    const data = await trending();
    res.json({ success: true, data });
});

module.exports = router;

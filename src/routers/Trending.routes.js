const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const { trending } = require("../controllers/Trends/trending");

//Get trending complaits
router.get("/", authenticateToken, async (req, res) => {
    try {
        const { page = 1, limit = 20, q = "", searchAll = "false" } = req.query;

        const data = await trending({
            page,
            limit,
            searchQuery: q,
            searchAll: String(searchAll).toLowerCase() === "true",
        });

        res.json({ success: true, data });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to load trending complaints",
            error: error.message,
        });
    }
});

module.exports = router;

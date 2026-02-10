const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const { GetPostByFeed } = require("../controllers/Post");

router.get("/feed", authenticateToken, async (req, res) => {
  const data = await GetPostByFeed();
  res.json({ success: true, data });
});

module.exports = router;

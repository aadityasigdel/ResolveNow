const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const { GetPostByFeed, GetPostImageById } = require("../controllers/Post");


// Get user feed
router.get("/feed", authenticateToken, async (req, res) => {
  try {
    const { lat, lng, page } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        error: "Latitude and Longitude are required",
      });
    }

    const data = await GetPostByFeed(
      parseFloat(lat),
      parseFloat(lng),
      parseInt(page) || 1
    );

    res.status(200).json({
      success: true,
      data: data || [],
    });

  } catch (err) {
    console.error("Feed error:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch feed",
    });
  }
});



// Get feed image

router.get("/:id/image", authenticateToken, async (req, res) => {
  try {
    const post = await GetPostImageById(req.params.id);

    if (!post || !post.img_proof) {
      return res.status(404).json({
        success: false,
        error: "Image not found",
      });
    }


    const imageBuffer = post.img_proof;


    res.set("Content-Length", imageBuffer.length);

    res.send(imageBuffer);

  } catch (err) {
    console.error("Image fetch error:", err);
    res.status(500).json({
      success: false,
      error: "Error loading image",
    });
  }
});

module.exports = router;
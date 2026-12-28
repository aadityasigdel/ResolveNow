const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const { getPostByFeed, getPostImageById } = require("../controllers/Post");
const { detectImageMime } = require("../middleware/uploadSecurity");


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

    const data = await getPostByFeed(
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
      message: "Unable to load feed right now. Please try again.",
      error: "Unable to load feed right now. Please try again.",
    });
  }
});



// Get feed image

router.get("/:id/image", authenticateToken, async (req, res) => {
  try {
    const post = await getPostImageById(req.params.id);

    if (!post || !post.img_proof) {
      return res.status(404).json({
        success: false,
        error: "Image not found",
      });
    }


    const imageBuffer = post.img_proof;
    const detectedMime = detectImageMime(imageBuffer) || "image/jpeg";

    res.set({
      "Content-Type": detectedMime,
      "Content-Length": imageBuffer.length,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=86400, stale-while-revalidate=3600",
    });

    res.send(imageBuffer);

  } catch (err) {
    console.error("Image fetch error:", err);
    res.status(500).json({
      success: false,
      message: "Unable to load complaint image right now. Please try again.",
      error: "Unable to load complaint image right now. Please try again.",
    });
  }
});

module.exports = router;
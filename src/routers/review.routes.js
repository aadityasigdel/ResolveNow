const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const {
    createReview,
    getComplaintReviewsByComplaintId,
} = require("../controllers/review");



// Get Reviews by ComplaintID
router.get(
    "/:complaintId",
    authenticateToken,
    getComplaintReviewsByComplaintId
);

router.post("/:complaintId", authenticateToken, createReview);


module.exports = router;
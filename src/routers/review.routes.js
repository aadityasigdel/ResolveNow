const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");
const {
    createReview,
    getComplaintReviewsByComplaintId,
} = require("../controllers/review");



// GET Reviews by Complaint ID
router.get(
    "/:complaintId",
    authenticateToken,
    getComplaintReviewsByComplaintId
);

router.post("/:complaintId", authenticateToken, createReview);


module.exports = router;
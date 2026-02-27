const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");

const {
    GetAllComplaints,
} = require("../controllers/ComplaintManagement/Complaint");
const {
    createComplaint,
} = require("../controllers/ComplaintManagement/createComplaint");

const {
    ReportComplaint,
} = require("../controllers/ComplaintManagement/ReportComplaint");

// GET ALL
router.get("/all", authenticateToken, async (req, res) => {
    try {
        const data = await GetAllComplaints();

        res.status(200).json({
            success: true,
            data: data || [],
        });
    } catch (err) {
        console.error("GetAllComplaints error:", err);
        res.status(500).json({
            success: false,
            error: "Failed to fetch complaints",
        });
    }
});

// CREATE
router.post("/create", authenticateToken, async (req, res) => {
    try {
        if (!req.body.title || !req.body.description) {
            return res.status(400).json({
                success: false,
                error: "Title and description are required",
            });
        }

        const data = await createComplaint({
            ...req.body,
            user_id: req.user.user_id,
        });

        res.status(201).json({
            success: true,
            data,
        });
    } catch (err) {
        console.error("CreateComplaint error:", err);
        res.status(500).json({
            success: false,
            error: "Failed to create complaint",
        });
    }
});

// REPORT
router.post("/report", authenticateToken, async (req, res) => {
    try {
        const { complaintId, organizationId } = req.body;

        if (
            !Number.isInteger(Number(complaintId)) ||
            !Number.isInteger(Number(organizationId))
        ) {
            return res.status(400).json({
                success: false,
                error: "Invalid input",
            });
        }

        const data = await ReportComplaint(
            complaintId,
            organizationId,
            req.user.user_id,
        );

        res.status(201).json({
            success: true,
            data,
        });
    } catch (err) {
        console.error("ReportComplaint error:", err);
        res.status(500).json({
            success: false,
            error: "Failed to report complaint",
        });
    }
});

module.exports = router;

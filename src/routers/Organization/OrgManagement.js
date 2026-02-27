const express = require("express");
const router = express.Router();
const authenticateToken = require("../../middleware/AuthMiddleware");
const requireOrganization = require("../../middleware/OrgMiddleware");
const {
    GetAllOrgComplaints,
} = require("../../controllers/Organization/OrgDashboard");
const {
    DeclineReport,
} = require("../../controllers/Organization/DeclineComplaint");
const {
    ResolveComplaint,
} = require("../../controllers/Organization/ResolveComplaint");

router.get(
    "/complaints/all",
    authenticateToken,
    requireOrganization,
    async (req, res) => {
        try {
            const organizationId = req.body.organization_id;

            const complaints = await GetAllOrgComplaints(organizationId);

            res.json({
                success: true,
                complaints: complaints,
            });
        } catch (err) {
            console.error("Organization complaints error:", err);
            res.status(500).json({
                success: false,
                message: "Server error",
            });
        }
    },
);

// RESOLVE
router.post("/report/resolve", authenticateToken, async (req, res) => {
    try {
        const { complaintId } = req.body;

        if (!Number.isInteger(Number(complaintId))) {
            return res.status(400).json({
                success: false,
                error: "Invalid complaint ID",
            });
        }

        const data = await ResolveComplaint(complaintId);

        if (!data) {
            return res.status(404).json({
                success: false,
                error: "Complaint not found",
            });
        }

        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.error("ResolveComplaint error:", err);
        res.status(500).json({
            success: false,
            error: "Failed to resolve complaint",
        });
    }
});

// DECLINE REPORT
router.post("/report/decline", authenticateToken, async (req, res) => {
    try {
        const { reportId, reason } = req.body;

        if (!Number.isInteger(Number(reportId))) {
            return res.status(400).json({
                success: false,
                error: "Invalid report ID",
            });
        }

        if (!reason || reason.trim().length < 3) {
            return res.status(400).json({
                success: false,
                error: "Decline reason is required",
            });
        }

        const data = await DeclineReport(reportId, reason);

        if (!data) {
            return res.status(404).json({
                success: false,
                error: "Report not found",
            });
        }

        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        console.error("DeclineReport error:", err);
        res.status(500).json({
            success: false,
            error: "Failed to decline report",
        });
    }
});
module.exports = router;

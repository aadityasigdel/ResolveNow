const express = require("express");
const router = express.Router();
const authenticateToken = require("../../middleware/AuthMiddleware");
const requireOrganization = require("../../middleware/OrgMiddleware");
const { MarkAsNoticed } = require("../../controllers/Organization/ComplaintNoticed");
const {
    GetAllOrgComplaints,
} = require("../../controllers/Organization/OrgDashboard");
const {
    DeclineReport,
} = require("../../controllers/Organization/DeclineComplaint");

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
                error: "Decline reason must be at least 3 characters",
            });
        }

        const data = await DeclineReport(Number(reportId), reason.trim());

        res.status(200).json({
            success: true,
            data,
        });

    } catch (err) {
        console.error("DeclineReport error:", err.message);

        res.status(400).json({
            success: false,
            error: err.message,
        });
    }
});

router.post("/report/mark", authenticateToken, async (req, res) => {
    try {
        const { reportId, userId } = req.body;

        if (!Number.isInteger(Number(reportId))) {
            return res.status(400).json({
                success: false,
                message: "Valid reportId is required"
            });
        }

        if (!Number.isInteger(Number(userId))) {
            return res.status(400).json({
                success: false,
                message: "Valid userId is required"
            });
        }

        const result = await MarkAsNoticed(Number(reportId), Number(userId));

        return res.status(200).json(result);

    } catch (err) {
        console.error("Mark Report Error:", err);

        return res.status(500).json({
            success: false,
            message: err.message || "Internal server error"
        });
    }
});

module.exports = router;

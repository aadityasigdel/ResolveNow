const express = require("express");
const router = express.Router();
const authenticateToken = require("../../middleware/AuthMiddleware");
const requireOrganization = require("../../middleware/OrgMiddleware");
const { markAsNoticed } = require("../../controllers/Organization/ComplaintNoticed");
const {
    getAllOrgComplaints, getOrganizationStats
} = require("../../controllers/Organization/OrgDashboard");
const { getAllOrganizations } = require("../../controllers/User");
const {
    declineReport,
} = require("../../controllers/Organization/DeclineComplaint");

const { getOrgById, updateOrgProfile } = require("../../controllers/Organization/OrgProfile")

//Get all organization list
router.get("/all-orgs", authenticateToken, async (req, res) => {
    try {
        const orgs = await getAllOrganizations();
        res.json({ success: true, data: orgs });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to fetch organizations" });
    }
});

//get all complaints
router.post("/complaints/all", authenticateToken, requireOrganization, async (req, res) => {
    try {
        const { organization_id, page: rawPage, limit: rawLimit, search, status } = req.body;
        const page = parseInt(rawPage) || 1;
        const limit = parseInt(rawLimit) || 10;

        if (!organization_id) {
            return res.status(400).json({
                success: false,
                message: "organization_id is required"
            });
        }

        const data = await getAllOrgComplaints(organization_id, page, limit, { search, status });

        return res.json({
            success: true,
            ...data,
        });

    } catch (err) {
        console.error("Organization complaints error:", err);

        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
});

// Get  user by ID
router.get("/user/:id", authenticateToken, async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (isNaN(id))
            return res
                .status(400)
                .json({ success: false, message: "Invalid user ID" });

        const user = await getOrgById(id);

        if (!user)
            return res
                .status(404)
                .json({ success: false, message: "User not found" });

        res.json({ success: true, user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});


// Decline complaint
router.post("/report/decline", authenticateToken, async (req, res) => {
    try {
        const { reportId, reason } = req.body; // reportId is actually complaintId from frontend
        const organizationId = req.user.user_id;

        if (!Number.isInteger(Number(reportId))) {
            return res.status(400).json({
                success: false,
                error: "Invalid complaint ID",
            });
        }

        if (!reason || reason.trim().length < 3) {
            return res.status(400).json({
                success: false,
                error: "Decline reason must be at least 3 characters",
            });
        }

        const data = await declineReport(Number(reportId), organizationId, reason.trim());

        res.status(200).json({
            success: true,
            data,
        });

    } catch (err) {
        console.error("declineReport error:", err.message);

        res.status(400).json({
            success: false,
            error: err.message,
        });
    }
});

//Mark Complaints as Noticed
router.post("/report/mark", authenticateToken, async (req, res) => {
    try {
        const { reportId, userId } = req.body; // reportId is actually complaintId from frontend
        const organizationId = req.user.user_id;

        if (!Number.isInteger(Number(reportId))) {
            return res.status(400).json({
                success: false,
                message: "Valid complaintId is required"
            });
        }

        if (!Number.isInteger(Number(userId))) {
            return res.status(400).json({
                success: false,
                message: "Valid userId is required"
            });
        }

        const result = await markAsNoticed(Number(reportId), Number(userId), organizationId);

        return res.status(200).json(result);

    } catch (err) {
        console.error("Mark Report Error:", err);

        return res.status(500).json({
            success: false,
            message: err.message || "Internal server error"
        });
    }
});

//get organization dashboard data
router.get("/dashboard/stats", authenticateToken, async (req, res) => {
    try {
        const organizationId = req.user.user_id;

        if (!organizationId) {
            return res.status(400).json({
                success: false,
                message: "Organization ID not found"
            });
        }

        const stats = await getOrganizationStats(organizationId);

        return res.status(200).json({
            success: true,
            data: stats
        });

    } catch (err) {
        console.error("Organization Stats Error:", err);

        return res.status(500).json({
            success: false,
            message: err.message || "Internal server error"
        });
    }
});
module.exports = router;

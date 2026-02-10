const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/AuthMiddleware");


const { GetAllComplaints } = require("../controllers/ComplaintManagement/Complaint");
const { createComplaint } = require("../controllers/ComplaintManagement/createComplaint");
const { ResolveComplaint } = require("../controllers/ComplaintManagement/ResolveComplaint");
const { ReportComplaint } = require("../controllers/ComplaintManagement/ReportComplaint");
const { DeclineReport } = require("../controllers/ComplaintManagement/DeclineComplaint");

// GET ALL
router.get("/all", authenticateToken, async (req, res) => {
    const data = await GetAllComplaints();
    res.json({ success: true, data });
});

// CREATE
router.post("/create", authenticateToken, async (req, res) => {
    const data = await createComplaint({
        ...req.body,
        user_id: req.user.user_id,
    });
    res.json(data);
});

// RESOLVE
router.post("/resolve", authenticateToken, async (req, res) => {
    const data = await ResolveComplaint(req.body.complaintId);
    res.json(data);
});

// REPORT
router.post("/report", authenticateToken, async (req, res) => {
    const data = await ReportComplaint(
        req.body.complaintId,
        req.body.organizationId,
        req.user.user_id,
    );
    res.json(data);
});

// DECLINE REPORT
router.post("/report/decline", authenticateToken, async (req, res) => {
    const data = await DeclineReport(req.body.reportId, req.body.reason);
    res.json(data);
});

module.exports = router;

const express = require("express");
const router = express.Router();
const authenticateToken = require("../../middleware/AuthMiddleware");

const {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    switchRole,
    changePassword
} = require("../../controllers/Admin/UserManagement");

const {
    getAllComplaints,
    getComplaintById,
    updateComplaint,
    deleteComplaint
} = require("../../controllers/Admin/ComplaintManagement");

const { generateReportSnapshot } = require("../../controllers/Admin/ReportGeneration");

// COMPLAINT MANAGEMENT
// Get all complaints with pagination
router.get("/complaints/all", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "admin")
            return res.status(403).json({ success: false, message: "Admin only" });

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        if (page < 1 || limit < 1 || limit > 100) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters"
            });
        }

        const { complaints, total } = await getAllComplaints(page, limit);

        res.status(200).json({
            success: true,
            complaints,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: limit
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Get complaint by ID
router.get("/complaints/:id", authenticateToken, async (req, res) => {
    try {
        const complaint = await getComplaintById(req.params.id);

        if (!complaint)
            return res.status(404).json({ success: false, message: "Complaint not found" });

        res.json({ success: true, complaint });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Update complaint
router.put("/complaints/:id", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "admin")
            return res.status(403).json({ success: false, message: "Admin only" });

        const updatedComplaint = await updateComplaint(req.params.id, req.body);

        res.json({ success: true, complaint: updatedComplaint });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Delete complaint
router.delete("/complaints/:id", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "admin")
            return res.status(403).json({ success: false, message: "Admin only" });

        await deleteComplaint(req.params.id);

        res.json({ success: true, message: "Complaint deleted successfully" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});


// USER MANAGEMENT


// Create user
router.post("/", authenticateToken, async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const userRole = req.user.role === "admin" ? role : "user";

        const user = await createUser(name, email, password, userRole);

        res.json({ success: true, user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Get all users with pagination
router.get("/", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "admin")
            return res.status(403).json({ success: false, message: "Admin only" });

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        if (page < 1 || limit < 1 || limit > 100) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters"
            });
        }

        const { users, total } = await getAllUsers(page, limit);

        res.json({
            success: true,
            users,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: limit
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Get single user
router.get("/:id", authenticateToken, async (req, res) => {
    try {
        const user = await getUserById(req.params.id);

        if (!user)
            return res.status(404).json({ success: false, message: "User not found" });

        res.json({ success: true, user });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Update profile
router.put("/:id", authenticateToken, async (req, res) => {
    try {
        if (req.user.user_id != req.params.id && req.user.role !== "admin")
            return res.status(403).json({ success: false, message: "Unauthorized" });

        const updated = await updateUser(req.params.id, req.body);

        res.json({ success: true, user: updated });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Switch role
router.put("/:id/role", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "admin")
            return res.status(403).json({ success: false, message: "Admin only" });

        const user = await switchRole(req.params.id, req.body.role);

        res.json({ success: true, user });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Change password
router.put("/:id/password", authenticateToken, async (req, res) => {
    try {
        if (req.user.user_id != req.params.id && req.user.role !== "admin")
            return res.status(403).json({ success: false, message: "Unauthorized" });

        await changePassword(req.params.id, req.body.newPassword);

        res.json({ success: true, message: "Password updated successfully" });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

//Report Generation


// Report generation
router.post("/reports/generate/:reportTypeId", authenticateToken, async (req, res) => {
    try {
        if (req.user.role !== "admin")
            return res.status(403).json({ success: false, message: "Admin only" });

        // Read timeframe from query string
        const timeframe = req.query.timeframe || 'all';

        const snapshot = await generateReportSnapshot(
            parseInt(req.params.reportTypeId, 10),
            req.user.user_id,
            timeframe
        );

        res.json({ success: true, snapshot });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});
module.exports = router;

const express = require("express");
const router = express.Router();
const authenticateToken = require("../../middleware/AuthMiddleware");
const requireAdmin = require("../../middleware/AdminMiddleware");
const { adminData, getAdminLogs } = require("../../controllers/Admin/AdminDashboard");


const {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    switchRole,
    changePassword,
} = require("../../controllers/Admin/UserManagement");

const {
    getAllComplaints,
    getComplaintById,
    updateComplaint,
    deleteComplaint,
} = require("../../controllers/Admin/ComplaintManagement");

const {
    generateReportSnapshot, getAllReports, deleteReportSnapshot
} = require("../../controllers/Admin/ReportGeneration");

// Complaint manageemnt

// Get all complaints 
router.get("/complaints", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const { search, status, category, date } = req.query;

        if (page < 1 || limit < 1 || limit > 100) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters",
            });
        }

        const { complaints, total } = await getAllComplaints(page, limit, {
            search,
            status,
            category,
            date,
        });

        res.json({
            success: true,
            complaints,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: limit,
            },
        });
    } catch (err) {
        console.error("Complaints fetch error:", err.stack);
        res.status(500).json({ 
            success: false, 
            message: err.message || "Server error",
            error: process.env.NODE_ENV === "development" ? err.stack : undefined
        });
    }
});

// Get complaint by ID
router.get(
    "/complaints/:id",
    authenticateToken,
    async (req, res) => {
        try {
            const id = parseInt(req.params.id, 10);

            if (isNaN(id))
                return res
                    .status(400)
                    .json({ success: false, message: "Invalid complaint ID" });

            const complaint = await getComplaintById(id);

            if (!complaint)
                return res
                    .status(404)
                    .json({ success: false, message: "Complaint not found" });

            res.json({ success: true, complaint });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: "Server error" });
        }
    },
);

// Update complaint
router.put(
    "/complaints/:id",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const id = parseInt(req.params.id, 10);

            if (isNaN(id))
                return res
                    .status(400)
                    .json({ success: false, message: "Invalid complaint ID" });

            const updatedComplaint = await updateComplaint(id, req.body, req.user.user_id);


            res.json({ success: true, complaint: updatedComplaint });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: "Server error" });
        }
    },
);

// Delete complaint
router.delete(
    "/complaints/:id",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const id = parseInt(req.params.id, 10);

            if (isNaN(id))
                return res
                    .status(400)
                    .json({ success: false, message: "Invalid complaint ID" });

            await deleteComplaint(id, req.user.user_id);


            res.json({
                success: true,
                message: "Complaint deleted successfully",
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: "Server error" });
        }
    },
);

// User management

// Create user
router.post("/user", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const user = await createUser(name, email, password, role, req.user.user_id);

        res.json({ success: true, user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

//update user
router.put("/user/:id", authenticateToken, async (req, res) => {
    try {
        if (req.user.user_id != req.params.id && req.user.role !== "admin")
            return res
                .status(403)
                .json({ success: false, message: "Unauthorized" });
        const updated = await updateUser(req.params.id, req.body, req.user.user_id);

        res.json({ success: true, user: updated });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Get all users 
router.get("/user", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const { search, role } = req.query;
        if (page < 1 || limit < 1 || limit > 100) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters",
            });
        }

        const { users, total } = await getAllUsers(page, limit, { search, role });

        res.json({
            success: true,
            users,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: limit,
            },
        });
    } catch (err) {
        console.error("Users fetch error:", err.stack);
        res.status(500).json({ 
            success: false, 
            message: err.message || "Server error",
            error: process.env.NODE_ENV === "development" ? err.stack : undefined
        });
    }
});

// Get single user
router.get("/user/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (isNaN(id))
            return res
                .status(400)
                .json({ success: false, message: "Invalid user ID" });

        const user = await getUserById(id);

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

// Switch user role
router.put("/:id/role", authenticateToken, requireAdmin, async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (isNaN(id))
            return res
                .status(400)
                .json({ success: false, message: "Invalid user ID" });

        const user = await switchRole(id, req.body.role, req.user.user_id);


        res.json({ success: true, user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Change password
router.put("/:id/password", authenticateToken, async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);

        if (isNaN(id))
            return res
                .status(400)
                .json({ success: false, message: "Invalid user ID" });

        if (req.user.user_id != id && req.user.role !== "admin")
            return res
                .status(403)
                .json({ success: false, message: "Unauthorized" });

        await changePassword(id, req.body.newPassword, req.user.user_id);


        res.json({ success: true, message: "Password updated successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// Report generation 
router.post(
    "/reports/generate/:reportTypeId",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const reportTypeId = parseInt(req.params.reportTypeId, 10);

            if (isNaN(reportTypeId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid report type ID",
                });
            }

            const { startDate, endDate, timeframe } = req.body;

            if (startDate && endDate) {
                if (new Date(endDate) < new Date(startDate)) {
                    return res.status(400).json({
                        success: false,
                        message: "End date must be after start date",
                    });
                }
            }

            const snapshot = await generateReportSnapshot(
                reportTypeId,
                req.user.user_id,
                {
                    startDate,
                    endDate,
                    timeframe: timeframe || "all",
                }
            );

            res.json({
                success: true,
                snapshot,
            });
        } catch (err) {
            console.error("Report generation error:", err);
            res.status(500).json({
                success: false,
                message: "Server error",
            });
        }
    }
);


//get reports data
router.get(
    "/reports/snapshots",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const reports = await getAllReports();
            res.json({ success: true, snapshots: reports });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: "Server error" });
        }
    }
);

//delete reports data 
router.delete(
    "/reports/snapshots/:id",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const id = req.params.id;
            const result = await deleteReportSnapshot(id);

            if (!result) {
                return res.status(404).json({
                    success: false,
                    message: "Report snapshot not found",
                });
            }

            res.json({
                success: true,
                message: "Report snapshot deleted successfully",
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: "Server error" });
        }
    }
);

//get dashboard data fro admin
router.get(
    "/dashboard",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const data = await adminData();

            res.json({
                success: true,
                ...data,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                success: false,
                message: "Server error",
            });
        }
    }
);

// Get admin logs
router.get(
    "/logs",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const page = parseInt(req.query.page, 10) || 1;
            const limit = parseInt(req.query.limit, 10) || 20;

            const { logs, total } = await getAdminLogs(page, limit);

            res.json({
                success: true,
                logs,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    totalItems: total,
                },
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: "Server error" });
        }
    }
);

// Export report as PDF
router.get(
    "/reports/snapshots/:id/pdf",
    authenticateToken,
    requireAdmin,
    async (req, res) => {
        try {
            const reportId = req.params.id;
            
            if (!reportId) {
                return res.status(400).json({
                    success: false,
                    message: "Report ID is required"
                });
            }

            const { generateReportPDF } = require("../../utils/pdfGenerator");
            const pdfDoc = await generateReportPDF(reportId);

            // Set response headers for PDF download
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename="report-${reportId}-${new Date().getTime()}.pdf"`);

            // Pipe PDF to response
            pdfDoc.pipe(res);
            pdfDoc.end();

        } catch (err) {
            console.error("PDF generation error:", err);
            res.status(500).json({
                success: false,
                message: err.message || "Failed to generate PDF"
            });
        }
    }
);

module.exports = router;


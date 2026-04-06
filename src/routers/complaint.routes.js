const express = require("express");
const router = express.Router();
const multer = require("multer");
const authenticateToken = require("../middleware/AuthMiddleware");
const pool = require("../db");

const {
    getAllComplaints,
    getComplaintsByUserId,
} = require("../controllers/ComplaintManagement/Complaint");

const {
    createComplaint,
} = require("../controllers/ComplaintManagement/createComplaint");

const {
    reportComplaint,
} = require("../controllers/ComplaintManagement/ReportComplaint");

const {
    resolveComplaint,
} = require("../controllers/ComplaintManagement/ResolveComplaint");

const {
    deleteComplaint,
} = require("../controllers/ComplaintManagement/DeleteComplaint");




// multer for imgs
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
});



// Get all complaints
router.get("/all", authenticateToken, async (req, res) => {
    try {
        const data = await getAllComplaints();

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

// Get user by ID
router.get("/user/:id", authenticateToken, async (req, res) => {
    try {
        const userId = Number(req.params.id);
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const data = await getComplaintsByUserId(userId, page, limit);

        res.status(200).json({
            success: true,
            ...data,
        });
    } catch (err) {
        console.error("GetComplaintsByUserId error:", err);
        res.status(500).json({
            success: false,
            error: "Failed to fetch user complaints",
        });
    }
});



// Create compaint

router.post(
    "/create",
    authenticateToken,
    upload.single("img_proof"),
    async (req, res) => {
        try {
            const {
                title,
                description,
                category,
                priority,
                address,
                latitude,
                longitude,
            } = req.body;


            const userCheck = await pool.query(
                "SELECT istrackerverified FROM users WHERE user_id = $1",
                [req.user.user_id]
            );

            if (userCheck.rows.length > 0 && userCheck.rows[0].istrackerverified === false) {
                return res.status(403).json({
                    success: false,
                    error: "You must verify your email address before posting a complaint.",
                });
            }

            if (!title || !description) {
                return res.status(400).json({
                    success: false,
                    error: "Title and description are required",
                });
            }

            const imgBuffer = req.file ? req.file.buffer : null;

            const data = await createComplaint({
                title,
                description,
                category,
                priority,
                address,
                latitude: latitude ? Number(latitude) : null,
                longitude: longitude ? Number(longitude) : null,
                img_proof: imgBuffer, // BYTEA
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
    }
);



// Report complaint to organization

router.post("/report", authenticateToken, async (req, res) => {
    try {
        const { complaintId, organizationId } = req.body;
        const userId = req.user.user_id;

        if (
            !Number.isInteger(Number(complaintId)) ||
            !Number.isInteger(Number(organizationId))
        ) {
            return res.status(400).json({
                success: false,
                error: "Invalid input",
            });
        }

        const data = await reportComplaint(
            Number(complaintId),
            Number(organizationId),
            userId
        );

        res.status(201).json({
            success: true,
            data,
        });

    } catch (err) {
        console.error("ReportComplaint error:", err.message);
        res.status(400).json({
            success: false,
            error: err.message,
        });
    }
});



// Mark complaint as resolved
router.post(
    "/report/resolve",
    authenticateToken,
    upload.single("img_proof"),
    async (req, res) => {
        try {
            const { complaintId } = req.body;

            if (!Number.isInteger(Number(complaintId))) {
                return res.status(400).json({
                    success: false,
                    error: "Invalid complaint ID",
                });
            }

            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    error: "Image proof is required to resolve complaint",
                });
            }

            const imgBuffer = req.file.buffer;

            const data = await resolveComplaint(
                Number(complaintId),
                imgBuffer
            );

            res.status(200).json({
                success: true,
                data,
            });

        } catch (err) {
            console.error("ResolveComplaint error:", err.message);
            res.status(400).json({
                success: false,
                error: err.message,
            });
        }
    }
);


// Delete complaints
router.delete("/:complaintId", authenticateToken, async (req, res) => {
    try {
        const complaintId = Number(req.params.complaintId);
        const userId = req.user.user_id;

        if (!Number.isInteger(complaintId)) {
            return res.status(400).json({
                success: false,
                error: "Invalid complaint ID",
            });
        }

        const data = await deleteComplaint(complaintId, userId);

        res.status(200).json({
            success: true,
            data,
        });

    } catch (err) {
        console.error("DeleteComplaint error:", err.message);
        const status = err.message.includes("not authorized") ? 403
            : err.message.includes("not found") ? 404
                : 400;
        res.status(status).json({
            success: false,
            error: err.message,
        });
    }
});

module.exports = router;
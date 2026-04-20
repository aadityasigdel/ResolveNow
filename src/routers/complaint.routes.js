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

const {
    submitComplaintFlag,
} = require("../controllers/ComplaintManagement/FlagComplaint");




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
        res.status(500).json({
            success: false,
            message: "Unable to load complaints right now. Please try again.",
            error: "Unable to load complaints right now. Please try again.",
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
        res.status(500).json({
            success: false,
            message: "Unable to load this user's complaints right now. Please try again.",
            error: "Unable to load this user's complaints right now. Please try again.",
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

            const trimmedTitle = typeof title === "string" ? title.trim() : "";
            const trimmedDescription = typeof description === "string" ? description.trim() : "";

            if (userCheck.rows.length > 0 && userCheck.rows[0].istrackerverified === false) {
                return res.status(403).json({
                    success: false,
                    error: "You must verify your email address before posting a complaint.",
                });
            }

            if (!trimmedTitle || !trimmedDescription) {
                return res.status(400).json({
                    success: false,
                    error: "Title and description are required",
                });
            }

            if (trimmedTitle.length < 5) {
                return res.status(400).json({
                    success: false,
                    error: "Title must be at least 5 characters",
                });
            }

            if (trimmedDescription.length < 10) {
                return res.status(400).json({
                    success: false,
                    error: "Description must be at least 10 characters",
                });
            }

            const imgBuffer = req.file ? req.file.buffer : null;

            const data = await createComplaint({
                title: trimmedTitle,
                description: trimmedDescription,
                category,
                priority,
                address: typeof address === "string" ? address.trim() : address,
                latitude: latitude ? Number(latitude) : null,
                longitude: longitude ? Number(longitude) : null,
                img_proof: imgBuffer, 
                user_id: req.user.user_id,
            });

            res.status(201).json({
                success: true,
                data,
            });

        } catch (err) {
            res.status(500).json({
                success: false,
                message: "Unable to create complaint right now. Please try again.",
                error: "Unable to create complaint right now. Please try again.",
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
                message: "Complaint ID and organization ID must be valid numbers.",
                error: "Complaint ID and organization ID must be valid numbers.",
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
        res.status(400).json({
            success: false,
            error: err.message,
        });
    }
});

// Flag complaint for moderation
router.post("/flag", authenticateToken, async (req, res) => {
    try {
        const { complaintId, reasonCode, reasonText } = req.body;
        const parsedComplaintId = Number(complaintId);

        if (!Number.isInteger(parsedComplaintId)) {
            return res.status(400).json({
                success: false,
                error: "Invalid complaint ID",
            });
        }

        if (!reasonCode || typeof reasonCode !== "string") {
            return res.status(400).json({
                success: false,
                error: "reasonCode is required",
            });
        }

        const result = await submitComplaintFlag(
            parsedComplaintId,
            req.user.user_id,
            reasonCode.trim(),
            typeof reasonText === "string" ? reasonText.trim() : ""
        );

        return res.status(201).json({
            success: true,
            data: result,
        });
    } catch (err) {
        if (
            err.message.includes("already flagged") ||
            err.message.includes("cannot flag")
        ) {
            return res.status(409).json({ success: false, error: err.message });
        }

        if (
            err.message.includes("Invalid") ||
            err.message.includes("not found")
        ) {
            return res.status(400).json({ success: false, error: err.message });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to submit complaint flag right now. Please try again.",
            error: "Unable to submit complaint flag right now. Please try again.",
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
const pool = require('../../db');

const resolveComplaint = async (complaintId, imgProof) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const complaintCheck = await client.query(
            `SELECT complaint_id, status, user_id
             FROM complaint
             WHERE complaint_id = $1`,
            [complaintId]
        );

        if (complaintCheck.rowCount === 0) {
            throw new Error("Complaint not found");
        }

        const complaint = complaintCheck.rows[0];

        if (complaint.status === "Resolved") {
            throw new Error("Complaint already resolved");
        }

        if (complaint.status === "Declined") {
            throw new Error("Declined complaints cannot be resolved");
        }

        const approvedReport = await client.query(
            `SELECT report_id
             FROM complaint_report
             WHERE complaint_id = $1
             AND report_status = 'Noticed'`,
            [complaintId]
        );

        if (approvedReport.rowCount === 0) {
            throw new Error("Complaint has not been noticed by the organization.");
        }

        const reportId = approvedReport.rows[0].report_id;

        // ✅ Save image proof in complaint_report
        if (!imgProof) {
            throw new Error("Image proof is required to resolve the complaint.");
        }

        await client.query(
            `UPDATE complaint_report
             SET img_proof = $1
             WHERE report_id = $2`,
            [imgProof, reportId]
        );

        // ✅ Resolve complaint
        const result = await client.query(
            `UPDATE complaint 
             SET status = 'Resolved',
                 resolution_date = NOW()
             WHERE complaint_id = $1
             RETURNING *`,
            [complaintId]
        );

        // ✅ Notification
        await client.query(
            `INSERT INTO notification 
             (user_id, complaint_id, type, message)
             VALUES ($1, $2, 'complaint_resolved',
             'Your complaint has been successfully resolved with proof.')`,
            [complaint.user_id, complaintId]
        );

        await client.query("COMMIT");

        return result.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

module.exports = { resolveComplaint };
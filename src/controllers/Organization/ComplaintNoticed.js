const pool = require('../../db');

const MarkAsNoticed = async (complaintId, userId) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Update complaint status
        const complaintResult = await client.query(
            `UPDATE complaint
             SET status = 'Noticed'
             WHERE complaint_id = $1
             RETURNING *`,
            [complaintId]
        );

        if (complaintResult.rowCount === 0) {
            throw new Error("Complaint not found or already marked");
        }

        const complaint = complaintResult.rows[0];

        // Update report status
        const reportResult = await client.query(
            `UPDATE complaint_report
             SET report_status = 'Noticed'
             WHERE complaint_id = $1`,
            [complaintId]
        );

        console.log(`Report rows updated: ${reportResult.rowCount}`);

        // Insert notification (no ON CONFLICT)
        await client.query(
            `INSERT INTO notification (user_id, complaint_id, type, message, is_read)
             VALUES ($1, $2, 'complaint_noticed',
             'Your complaint has been noticed and is under review', false)`,
            [userId, complaintId]
        );

        await client.query("COMMIT");

        return {
            success: true,
            message: "Complaint and report marked as Noticed",
            data: complaint
        };

    } catch (error) {
        await client.query("ROLLBACK");

        console.error("MarkAsNoticed Error:", error.message);

        throw new Error(error.message || "Failed to mark as noticed");
    } finally {
        client.release();
    }
};

module.exports = { MarkAsNoticed };
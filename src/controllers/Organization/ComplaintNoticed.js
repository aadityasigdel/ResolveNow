const pool = require('../../db');

// Mark Compaints as noticed
const markAsNoticed = async (complaintId, userId, organizationId) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

    
        const complaintResult = await client.query(
            `UPDATE complaint
             SET status = 'Noticed'
             WHERE complaint_id = $1
             RETURNING *`,
            [complaintId]
        );

        if (complaintResult.rowCount === 0) {
            throw new Error("Complaint not found");
        }

        const complaint = complaintResult.rows[0];

       
        const reportResult = await client.query(
            `UPDATE complaint_report
             SET report_status = 'Noticed'
             WHERE complaint_id = $1 AND organization_id = $2`,
            [complaintId, organizationId]
        );

        if (reportResult.rowCount === 0) {
             throw new Error("No report found for this organization and complaint");
        }

        console.log(`Report rows updated: ${reportResult.rowCount}`);

       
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

        console.error("markAsNoticed Error:", error.message);

        throw new Error(error.message || "Failed to mark as noticed");
    } finally {
        client.release();
    }
};

module.exports = { markAsNoticed };
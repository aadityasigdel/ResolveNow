const pool = require('../../db');

const declineReport = async (complaintId, organizationId, reason) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

       
        const reportCheck = await client.query(
            `SELECT report_status, complaint_id, reported_by
             FROM complaint_report
             WHERE complaint_id = $1 AND organization_id = $2`,
            [complaintId, organizationId]
        );

        if (reportCheck.rowCount === 0) {
            throw new Error("Report not found for this organization and complaint");
        }

        const report = reportCheck.rows[0];

        if (report.report_status === "Declined") {
            throw new Error("Report already declined");
        }

        if (report.report_status === "Approved") {
            throw new Error("Approved reports cannot be declined");
        }

     
        const complaintCheck = await client.query(
            `SELECT status
             FROM complaint
             WHERE complaint_id = $1`,
            [complaintId]
        );

        if (complaintCheck.rows[0].status === "Resolved") {
            throw new Error("Cannot decline report of a resolved complaint");
        }

       
        const updated = await client.query(
            `UPDATE complaint_report
             SET report_status = 'Declined',
                 decline_reason = $3
             WHERE complaint_id = $1 AND organization_id = $2
             RETURNING *`,
            [complaintId, organizationId, reason]
        );

        
        await client.query(
            `UPDATE complaint
             SET status = 'Declined'
             WHERE complaint_id = $1`,
            [complaintId]
        );

       
        await client.query(
            `INSERT INTO notification (user_id, complaint_id, type, message)
             VALUES ($1, $2, 'report_declined',
             'Your complaint report was declined')`,
            [report.reported_by, complaintId]
        );

        await client.query("COMMIT");

        return updated.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

module.exports = { declineReport };
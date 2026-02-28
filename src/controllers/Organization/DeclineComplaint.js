const pool = require('../../db');

const DeclineReport = async (reportId, reason) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // ✅ Fetch report first
        const reportCheck = await client.query(
            `SELECT report_status, complaint_id, reported_by
             FROM complaint_report
             WHERE report_id = $1`,
            [reportId]
        );

        if (reportCheck.rowCount === 0) {
            throw new Error("Report not found");
        }

        const report = reportCheck.rows[0];

        if (report.report_status === "Declined") {
            throw new Error("Report already declined");
        }

        if (report.report_status === "Approved") {
            throw new Error("Approved reports cannot be declined");
        }

        // ✅ Check complaint status
        const complaintCheck = await client.query(
            `SELECT status
             FROM complaint
             WHERE complaint_id = $1`,
            [report.complaint_id]
        );

        if (complaintCheck.rows[0].status === "Resolved") {
            throw new Error("Cannot decline report of a resolved complaint");
        }

        // ✅ Update report
        const updated = await client.query(
            `UPDATE complaint_report
             SET report_status = 'Declined',
                 decline_reason = $2
             WHERE report_id = $1
             RETURNING *`,
            [reportId, reason]
        );

        // ✅ Optional: Update complaint only if needed
        await client.query(
            `UPDATE complaint
             SET status = 'Declined'
             WHERE complaint_id = $1`,
            [report.complaint_id]
        );

        // ✅ Notify original reporter
        await client.query(
            `INSERT INTO notification (user_id, complaint_id, type, message)
             VALUES ($1, $2, 'report_declined',
             'Your complaint report was declined')`,
            [report.reported_by, report.complaint_id]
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

module.exports = { DeclineReport };
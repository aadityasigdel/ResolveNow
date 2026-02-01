const pool = require('../../db');

const DeclineReport = async (reportId, reason) => {
    // 1. Decline the report
    const result = await pool.query(
        `UPDATE complaint_report
         SET report_status = 'Declined',
             decline_reason = $2
         WHERE report_id = $1
         RETURNING *`,
        [reportId, reason]
    );

    if (result.rowCount === 0) {
        throw new Error("Report not found");
    }

    const report = result.rows[0];
    const orgId = report.organization_id;
    const complaintId = report.complaint_id;

    // 2. Notify organization
    await pool.query(
        `INSERT INTO notification (user_id, complaint_id, type, message)
         VALUES ($1, $2, 'report_declined', 'Your complaint report was declined')`,
        [orgId, complaintId]
    );

    return {
        success: true,
        message: "Report declined",
        data: report
    };
};

module.exports = { DeclineReport };

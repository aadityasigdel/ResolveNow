const pool = require('../../db');

const ReportComplaint = async (complaintId, organizationId, reportedBy) => {
    // 1. Insert report
    const result = await pool.query(
        `INSERT INTO complaint_report
         (complaint_id, organization_id, reported_by)
         VALUES ($1,$2,$3)
         RETURNING *`,
        [complaintId, organizationId, reportedBy]
    );

    const report = result.rows[0];

    // 2. Notify organization
    await pool.query(
        `INSERT INTO notification (user_id, complaint_id, type, message)
         VALUES ($1, $2, 'complaint_reported', 'A new complaint has been reported to your organization')`,
        [organizationId, complaintId]
    );

    return {
        success: true,
        message: "Complaint reported",
        data: report
    };
};

module.exports = { ReportComplaint };

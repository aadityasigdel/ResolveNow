const pool = require('../../db');

const ReportComplaint = async (complaintId, organizationId, reportedBy) => {
    const result = await pool.query(
        `INSERT INTO complaint_report
        (complaint_id, organization_id, reported_by)
        VALUES ($1,$2,$3)
        RETURNING *`,
        [complaintId, organizationId, reportedBy]
    );

    return {
        success: true,
        message: "Complaint reported",
        data: result.rows[0]
    };
};

module.exports = { ReportComplaint };

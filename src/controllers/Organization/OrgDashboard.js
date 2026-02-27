const pool = require('../../db.js');

const GetAllOrgComplaints = async (organizationId) => {
    try {
        const { rows } = await pool.query(
            `
            SELECT 
                c.*,
                cr.report_status,
                cr.reported_at
            FROM complaint c
            INNER JOIN complaint_report cr 
                ON c.complaint_id = cr.complaint_id
            WHERE cr.organization_id = $1
            ORDER BY c.submission_date DESC
            `,
            [organizationId]
        );

        return rows;

    } catch (error) {
        console.error("Error fetching organization complaints:", error);
        throw error;
    }
};

module.exports = { GetAllOrgComplaints };
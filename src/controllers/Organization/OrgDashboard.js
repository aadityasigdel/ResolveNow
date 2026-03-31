const pool = require('../../db.js');


//get complaints details
const GetAllOrgComplaints = async (organizationId, page = 1, limit = 10) => {
    try {
        const offset = (page - 1) * limit;

        const { rows } = await pool.query(
            `
            SELECT 
                c.complaint_id,
                MAX(c.title) as title,
                MAX(c.description) as description,
                MAX(c.submission_date) as submission_date,
                MAX(c.status) as status,
                MAX(c.priority) as priority,
                MAX(c.category) as category,
                MAX(c.user_id) as user_id,
                MAX(cr.report_status) as report_status,
                MAX(cr.reported_at) as reported_at
            FROM complaint c
            INNER JOIN complaint_report cr 
                ON c.complaint_id = cr.complaint_id
            WHERE cr.organization_id = $1
            GROUP BY c.complaint_id
            ORDER BY MAX(c.submission_date) DESC
            LIMIT $2 OFFSET $3
            `,
            [organizationId, limit, offset]
        );

        const { rows: countRows } = await pool.query(
            `
            SELECT COUNT(DISTINCT c.complaint_id) AS total
            FROM complaint c
            INNER JOIN complaint_report cr
            ON c.complaint_id = cr.complaint_id
            WHERE cr.organization_id = $1
            `,
            [organizationId]
        );

        return {
            complaints: rows,
            total: parseInt(countRows[0].total, 10),
            page,
            limit,
            totalPages: Math.ceil(countRows[0].total / limit),
        };

    } catch (error) {
        console.error("Error fetching organization complaints:", error);
        throw error;
    }
};

//Get Organization dashboard details
const GetOrganizationStats = async (organizationId) => {
    try {
        const { rows } = await pool.query(
            `
            SELECT 
                COUNT(*) AS total,
                
                COUNT(*) FILTER (
                    WHERE cr.report_status = 'Pending'
                ) AS pending,
                
                COUNT(*) FILTER (
                    WHERE c.status = 'Resolved'
                ) AS completed,
                
                COUNT(*) FILTER (
                    WHERE cr.report_status = 'Declined'
                ) AS rejected,
                
                COUNT(*) FILTER (
                    WHERE cr.report_status = 'Noticed'
                ) AS noticed

            FROM complaint c
            INNER JOIN complaint_report cr
                ON c.complaint_id = cr.complaint_id
            WHERE cr.organization_id = $1
            `,
            [organizationId]
        );

        return {
            total: parseInt(rows[0].total, 10),
            pending: parseInt(rows[0].pending, 10),
            completed: parseInt(rows[0].completed, 10),
            rejected: parseInt(rows[0].rejected, 10),
            noticed: parseInt(rows[0].noticed, 10),
        };

    } catch (error) {
        console.error("Error fetching organization stats:", error);
        throw error;
    }
};

module.exports = { GetAllOrgComplaints, GetOrganizationStats };
const pool = require('../../db.js');


// Get all organization complaints with filters and pagination
const GetAllOrgComplaints = async (organizationId, page = 1, limit = 10, filters = {}) => {
    try {
        const { search, status } = filters;
        const offset = (page - 1) * limit;

        let query = `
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
                MAX(cr.created_at) as created_at
            FROM complaint c
            INNER JOIN complaint_report cr 
                ON c.complaint_id = cr.complaint_id
            WHERE cr.organization_id = $1
        `;
        const values = [organizationId];
        let paramIndex = 2;

        if (search) {
            query += ` AND (c.title ILIKE $${paramIndex} OR c.description ILIKE $${paramIndex})`;
            values.push(`%${search}%`);
            paramIndex++;
        }

        if (status) {
            query += ` AND c.status = $${paramIndex}`;
            values.push(status);
            paramIndex++;
        }

        query += ` GROUP BY c.complaint_id ORDER BY MAX(c.submission_date) DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
        values.push(limit, offset);

        const { rows } = await pool.query(query, values);

        // Count query for pagination
        let countQuery = `
            SELECT COUNT(DISTINCT c.complaint_id) AS total
            FROM complaint c
            INNER JOIN complaint_report cr
            ON c.complaint_id = cr.complaint_id
            WHERE cr.organization_id = $1
        `;
        const countValues = [organizationId];
        let countParamIndex = 2;

        if (search) {
            countQuery += ` AND (c.title ILIKE $${countParamIndex} OR c.description ILIKE $${countParamIndex})`;
            countValues.push(`%${search}%`);
            countParamIndex++;
        }

        if (status) {
            countQuery += ` AND c.status = $${countParamIndex}`;
            countValues.push(status);
            countParamIndex++;
        }

        const { rows: countRows } = await pool.query(countQuery, countValues);

        return {
            complaints: rows,
            total: parseInt(countRows[0].total, 10),
            page,
            limit,
            totalPages: Math.ceil(parseInt(countRows[0].total, 10) / limit),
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
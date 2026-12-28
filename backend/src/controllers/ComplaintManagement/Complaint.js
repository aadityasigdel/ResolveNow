const pool = require('../../db.js');

const getAllComplaints = async () => {
    const query = `
        SELECT 
            complaint_id, title, description, category, priority, 
            status, address, submission_date, latitude, longitude, 
            user_id, (img_proof IS NOT NULL) AS has_image
        FROM complaint
        WHERE COALESCE(moderation_status::text, 'normal') <> 'removed'
        ORDER BY submission_date DESC
        LIMIT 300
    `;
    const { rows } = await pool.query(query);
    return rows;
}

const getComplaintsByUserId = async (userId, page = 1, limit = 10) => {
    const offset = (page - 1) * limit;

    const query = `
        SELECT 
            c.*,
            u.name AS user_name,
            (CASE WHEN u.avatar IS NOT NULL THEN encode(u.avatar, 'base64') ELSE NULL END) AS user_avatar,
            (SELECT COUNT(*)::int FROM vote v WHERE v.complaint_id = c.complaint_id) AS vote_count,
            (SELECT COUNT(*)::int FROM feedback f WHERE f.complaint_id = c.complaint_id) AS feedback_count
        FROM complaint c
        LEFT JOIN users u ON u.user_id = c.user_id
                WHERE c.user_id = $1
                    AND COALESCE(c.moderation_status::text, 'normal') <> 'removed'
        ORDER BY c.submission_date DESC
        LIMIT $2 OFFSET $3
    `;

        const countQuery = `SELECT COUNT(*) FROM complaint WHERE user_id = $1 AND COALESCE(moderation_status::text, 'normal') <> 'removed'`;

    const { rows } = await pool.query(query, [userId, limit, offset]);
    const { rows: countRows } = await pool.query(countQuery, [userId]);

    const total = parseInt(countRows[0].count, 10);

    return {
        complaints: rows,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        currentPage: page
    };
}

module.exports = { getAllComplaints, getComplaintsByUserId };
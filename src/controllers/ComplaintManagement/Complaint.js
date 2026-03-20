const pool = require('../../db.js');

const GetAllComplaints = async () => {
    const query = `
        SELECT 
            complaint_id, title, description, category, priority, 
            status, address, submission_date, latitude, longitude, 
            user_id, (img_proof IS NOT NULL) AS has_image
        FROM complaint
        ORDER BY submission_date DESC
        LIMIT 300
    `;
    const { rows } = await pool.query(query);
    return rows;
}

const GetComplaintsByUserId = async (userId) => {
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
        ORDER BY c.submission_date DESC
    `;
    const { rows } = await pool.query(query, [userId]);
    return rows;
}

module.exports = { GetAllComplaints, GetComplaintsByUserId };
const pool = require('../db.js');

const GetAllPost = async () => {

    const query = `
        SELECT 
            c.*,
            COUNT(v.vote_id) AS vote_count,
            json_agg(
                json_build_object(
                    'feedback_id', f.feedback_id,
                    'user_id', f.user_id,
                    'rating', f.rating,
                    'comment', f.comment,
                    'created_at', f.created_at
                )
            ) FILTER (WHERE f.feedback_id IS NOT NULL) AS feedback
        FROM Complaint c
        LEFT JOIN Vote v ON v.complaint_id = c.complaint_id
        LEFT JOIN Feedback f ON f.complaint_id = c.complaint_id
        GROUP BY c.complaint_id
        ORDER BY c.complaint_id DESC;
    `;

    const { rows } = await pool.query(query);
    return rows;
};

module.exports = { GetAllPost };

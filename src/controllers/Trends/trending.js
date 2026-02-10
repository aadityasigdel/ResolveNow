const pool = require("../../db");

const trending = async () => {
    const query = `
    SELECT c.*, COUNT(v.vote_id) AS vote_count
    FROM complaint c
    LEFT JOIN votes v ON c.complaint_id = v.complaint_id
    WHERE DATE(v.created_at) = CURRENT_DATE
    GROUP BY c.complaint_id
    ORDER BY vote_count DESC
    LIMIT 1
  `;

    const { rows } = await pool.query(query);
    return rows[0] || null;
};

module.exports = { trending };

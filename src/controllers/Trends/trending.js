const pool = require("../../db");

const trending = async () => {
  const query = `
    SELECT
      c.complaint_id,
      c.user_id,
      c.title,
      c.description,
      c.category,
      c.priority,
      c.status,
      c.submission_date,
      c.latitude,
      c.longitude,
      c.address,
      c.img_proof,
      v.vote_count
    FROM complaint c
    JOIN (
      SELECT complaint_id, COUNT(*)::int AS vote_count
      FROM vote
      GROUP BY complaint_id
    ) v ON v.complaint_id = c.complaint_id
    WHERE c.submission_date >= CURRENT_DATE
      AND c.submission_date < CURRENT_DATE + INTERVAL '1 day'
    ORDER BY v.vote_count DESC, c.submission_date DESC
    LIMIT 20;
  `;

  const { rows } = await pool.query(query);
  return rows;
};


module.exports = { trending };
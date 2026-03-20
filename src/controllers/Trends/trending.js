const pool = require("../../db");

//Trending logic
const trending = async () => {
  const query = `
  SELECT
    c.complaint_id,
    c.user_id,

    u.name   AS user_name,
      CASE
          WHEN u.avatar IS NOT NULL
          THEN encode(u.avatar, 'base64')
          ELSE NULL
        END AS user_avatar,

    c.title,
    c.description,
    c.category,
    c.priority,
    c.status,
    c.submission_date,
    c.latitude,
    c.longitude,
    c.address,
    (c.img_proof IS NOT NULL) AS has_image,

    v.vote_count

  FROM complaint c
  LEFT JOIN users u ON u.user_id = c.user_id

  LEFT JOIN (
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
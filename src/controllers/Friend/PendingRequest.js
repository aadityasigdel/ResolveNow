const pool = require('../../db');

// GET PENDING REQUESTS
const GetPendingRequests = async (userId) => {
  const result = await pool.query(
    `
  SELECT DISTINCT
    u.user_id,
    u.name,
    u.email,
    CASE
      WHEN u.avatar IS NOT NULL
      THEN encode(u.avatar, 'base64')
      ELSE NULL
    END AS user_avatar
  FROM users u
  JOIN user_friend f
    ON u.user_id = f.sender_id
  WHERE f.receiver_id = $1
    AND f.status = 'pending'
  `,
    [userId]
  );
  return result.rows;
};

module.exports = { GetPendingRequests };
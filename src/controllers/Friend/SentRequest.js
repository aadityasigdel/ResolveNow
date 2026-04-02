const pool = require('../../db');

// Get all sent friend requests
const GetSentRequests = async (userId) => {
  const result = await pool.query(
    `
  SELECT 
    u.user_id,
    u.name,
    u.email,
    (u.avatar IS NOT NULL) AS has_avatar
  FROM users u
  JOIN user_friend f
    ON u.user_id = f.receiver_id
  WHERE f.sender_id = $1
    AND f.status = 'pending'
  `,
    [userId]
  );
  return result.rows;
};

module.exports = { GetSentRequests };

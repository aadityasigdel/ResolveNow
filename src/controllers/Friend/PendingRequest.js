const pool = require('../../db');

//Get all pending friends request
const GetPendingRequests = async (userId) => {
  const result = await pool.query(
    `
  SELECT 
    u.user_id,
    u.name,
    u.email,
    (u.avatar IS NOT NULL) AS has_avatar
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
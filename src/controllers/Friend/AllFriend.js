const pool = require("../../db");

// Get all friends
const GetFriends = async (userId) => {
  const result = await pool.query(
    `
    SELECT 
      u.user_id,
      u.name,
      u.email,
      (u.avatar IS NOT NULL) AS has_avatar
    FROM users u
    WHERE u.user_id IN (
      SELECT sender_id FROM user_friend WHERE receiver_id = $1 AND status = 'accepted'
      UNION
      SELECT receiver_id FROM user_friend WHERE sender_id = $1 AND status = 'accepted'
    )
    `,
    [userId]
  );
  return result.rows;
};

module.exports = { GetFriends };

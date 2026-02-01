const pool = require('../../db');

// GET FRIEND LIST
const GetFriends = async (userId) => {
    const result = await pool.query(
        `SELECT u.user_id, u.name, u.email
         FROM users u
         JOIN user_friend f
           ON (u.user_id = f.sender_id OR u.user_id = f.receiver_id)
         WHERE (f.sender_id = $1 OR f.receiver_id = $1)
           AND f.status = 'accepted'
           AND u.user_id != $1`,
        [userId]
    );

    return result.rows;
};

module.exports = { GetFriends };
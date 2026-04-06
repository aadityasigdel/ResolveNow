const pool = require('../../db');



// Accept friends request
const acceptFriendRequest = async (senderId, receiverId) => {
    const result = await pool.query(
        `UPDATE user_friend
         SET status = 'accepted'
         WHERE sender_id = $1
           AND receiver_id = $2
           AND status = 'pending'
         RETURNING *`,
        [senderId, receiverId]
    );

    if (result.rows.length === 0) {
        throw new Error("No pending friend request found");
    }

    return {
        success: true,
        message: "Friend request accepted"
    };
};





module.exports = { acceptFriendRequest };

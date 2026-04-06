const pool = require('../../db');

// Remove friend
const RemoveFriend = async (userId, friendId) => {
    if (!userId || !friendId) {
        throw new Error("User ID and Friend ID are required");
    }

    if (userId === friendId) {
        throw new Error("You cannot remove yourself as a friend");
    }

    const result = await pool.query(
        `DELETE FROM user_friend
         WHERE ((sender_id = $1 AND receiver_id = $2)
                OR (sender_id = $2 AND receiver_id = $1))
           AND status = 'accepted'
         RETURNING *`,
        [userId, friendId]
    );

    if (result.rows.length === 0) {
        throw new Error("Friend relationship not found");
    }

    return {
        success: true,
        message: "Friend removed successfully"
    };
};

module.exports = { RemoveFriend };

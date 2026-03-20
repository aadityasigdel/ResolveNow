const pool = require('../../db');

// Send friends request
const SendFriendRequest = async (senderId, receiverId) => {
    if (!senderId || !receiverId) {
        throw new Error("Sender and receiver required");
    }

    if (senderId === receiverId) {
        throw new Error("You cannot send request to yourself");
    }


    const exists = await pool.query(
        `SELECT * FROM user_friend
         WHERE ((sender_id = $1 AND receiver_id = $2)
                OR (sender_id = $2 AND receiver_id = $1))
           AND status IN ('pending', 'accepted')`,
        [senderId, receiverId]
    );

    if (exists.rows.length > 0) {
        throw new Error("Friend request already exists");
    }

    
    const declined = await pool.query(
        `SELECT * FROM user_friend
         WHERE sender_id = $1 AND receiver_id = $2 AND status = 'declined'`,
        [senderId, receiverId]
    );

    if (declined.rows.length > 0) {
       
        await pool.query(
            `UPDATE user_friend
             SET status = 'pending', created_at = NOW()
             WHERE sender_id = $1 AND receiver_id = $2 AND status = 'declined'`,
            [senderId, receiverId]
        );
    } else {
        // Insert a new friend request
        await pool.query(
            `INSERT INTO user_friend (sender_id, receiver_id, status)
             VALUES ($1, $2, 'pending')`,
            [senderId, receiverId]
        );
    }

    return {
        success: true,
        message: "Friend request sent successfully"
    };
};

module.exports = { SendFriendRequest };

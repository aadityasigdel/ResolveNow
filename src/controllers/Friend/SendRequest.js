const pool = require('../../db');

// SEND FRIEND REQUEST
const SendFriendRequest = async (senderId, receiverId) => {
    if (!senderId || !receiverId) {
        throw new Error("Sender and receiver required");
    }

    if (senderId === receiverId) {
        throw new Error("You cannot send request to yourself");
    }

    // Check if already exists 
    const exists = await pool.query(
        `SELECT * FROM user_friend
         WHERE (sender_id = $1 AND receiver_id = $2)
            OR (sender_id = $2 AND receiver_id = $1)`,
        [senderId, receiverId]
    );

    if (exists.rows.length > 0) {
        throw new Error("Friend request already exists");
    }

    await pool.query(
        `INSERT INTO user_friend (sender_id, receiver_id, status)
         VALUES ($1, $2, 'pending')`,
        [senderId, receiverId]
    );

    return {
        success: true,
        message: "Friend request sent successfully"
    };
};



module.exports = { SendFriendRequest };
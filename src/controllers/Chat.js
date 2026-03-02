const pool = require("../db");

// GET CONVERSATIONS (two-user chat schema)
const GetConversations = async (userId) => {
    return pool.query(
        `
        SELECT c.conversation_id AS id,
               c.created_at,
               json_agg(
                   json_build_object(
                       'id', u.user_id,
                       'name', u.name,
                       'avatar', encode(u.avatar, 'base64')
                   )
               ) AS participants
        FROM conversations c
        JOIN users u ON u.user_id IN (c.user1_id, c.user2_id)
        WHERE c.user1_id = $1 OR c.user2_id = $1
        GROUP BY c.conversation_id
        ORDER BY c.created_at DESC
        `,
        [userId]
    );
};

// GET MESSAGES (messages table)
const GetMessages = async (conversationId) => {
    return pool.query(
        `
        SELECT m.message_id AS id,
               m.content,
               m.message_type AS type,
               m.sender_id,
               m.created_at,
               json_build_object(
                   'id', u.user_id,
                   'name', u.name,
                   'avatar', encode(u.avatar, 'base64')
               ) AS sender
        FROM messages m
        LEFT JOIN users u ON u.user_id = m.sender_id
        WHERE m.conversation_id = $1
        ORDER BY m.created_at ASC
        `,
        [conversationId]
    );
};

// SEND MESSAGE
const SendMessage = async ({ conversationId, senderId, content, type }, req) => {
    const result = await pool.query(
        `
        INSERT INTO messages (conversation_id, sender_id, message_type, content)
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
        [conversationId, senderId, type, content]
    );

    // SOCKET EMIT
    const io = req.app.get("io");
    io.to(`conversation_${conversationId}`).emit("new-message", result.rows[0]);

    return result;
};

// ORGANIZATIONS 
const GetOrganizations = async () => {
    return pool.query(
        `
        SELECT user_id AS id,
               name,
               encode(avatar, 'base64') AS avatar
        FROM users
        WHERE role = 'organization'
        `
    );
};

module.exports = {
    GetConversations,
    GetMessages,
    SendMessage,
    GetOrganizations,
};
const pool = require("../db");

// CREATE OR GET CONVERSATION
const CreateConversation = async (user1Id, user2Id) => {
    // Check if a conversation already exists
    const checkQuery = `
        SELECT conversation_id AS id FROM conversations 
        WHERE (user1_id = $1 AND user2_id = $2) OR (user1_id = $2 AND user2_id = $1)
    `;
    const existingConv = await pool.query(checkQuery, [user1Id, user2Id]);

    if (existingConv.rows.length > 0) {
        return existingConv.rows[0];
    }

    try {
        // Create new one
        const newConv = await pool.query(
            `INSERT INTO conversations (user1_id, user2_id) 
             VALUES ($1, $2) RETURNING conversation_id AS id`,
            [user1Id, user2Id]
        );
        return newConv.rows[0];
    } catch (err) {
        // Handle concurrent insert race condition (if unique constraint exists)
        const retryConv = await pool.query(checkQuery, [user1Id, user2Id]);
        if (retryConv.rows.length > 0) return retryConv.rows[0];
        throw err;
    }
};

// GET CONVERSATIONS
const GetConversations = async (userId) => {
    // Use CTE to fetch last messages heavily optimizing the join
    const result = await pool.query(
        `
        WITH LastMessages AS (
            SELECT DISTINCT ON (conversation_id)
                conversation_id,
                content AS last_message,
                created_at AS last_message_date
            FROM messages
            ORDER BY conversation_id, created_at DESC
        )
        SELECT c.conversation_id AS id,
               c.created_at,
               lm.last_message AS "lastMessage",
               COALESCE(lm.last_message_date, c.created_at) AS sort_date,
               json_agg(
                   json_build_object(
                       'id', u.user_id,
                       'name', u.name,
                       'avatar', CASE WHEN u.user_id != $1 THEN encode(u.avatar, 'base64') ELSE NULL END
                   )
               ) AS participants
        FROM conversations c
        JOIN users u ON u.user_id IN (c.user1_id, c.user2_id)
        LEFT JOIN LastMessages lm ON lm.conversation_id = c.conversation_id
        WHERE c.user1_id = $1 OR c.user2_id = $1
        GROUP BY c.conversation_id, c.created_at, lm.last_message, lm.last_message_date
        ORDER BY sort_date DESC
        `,
        [userId]
    );
    return result.rows;
};

// GET MESSAGES
const GetMessages = async (conversationId) => {
    // Limits payload size by only returning the 200 most recent messages, preventing huge un-paginated DB hits.
    const result = await pool.query(
        `
        SELECT * FROM (
            SELECT m.message_id AS id,
                   m.content,
                   m.message_type AS type,
                   m.sender_id,
                   m.created_at
            FROM messages m
            WHERE m.conversation_id = $1
            ORDER BY m.created_at DESC
            LIMIT 200
        ) sub
        ORDER BY sub.created_at ASC
        `,
        [conversationId]
    );
    return result.rows;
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

    const message = result.rows[0];

    // SOCKET EMIT
    const io = req.app.get("io");
    if (io) {
        io.to(`conversation_${conversationId}`).emit("new-message", message);
    }

    return message;
};

// ORGANIZATIONS 
const GetOrganizations = async () => {
    const result = await pool.query(
        `
        SELECT user_id, 
               user_id AS id,
               name,
               encode(avatar, 'base64') AS avatar
        FROM users
        WHERE role = 'organization'
        ORDER BY name ASC
        LIMIT 100
        `
    );
    return result.rows;
};

module.exports = {
    CreateConversation,
    GetConversations,
    GetMessages,
    SendMessage,
    GetOrganizations,
};
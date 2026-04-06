const pool = require("../../db");

//Mark Notification as read
const markAsReadById = async (notificationId, userId) => {
    const query = `
        UPDATE notification
        SET is_read = true
        WHERE notification_id = $1
          AND user_id = $2
          AND is_read = false
        RETURNING *;
    `;

    const { rows } = await pool.query(query, [
        notificationId,
        userId,
    ]);

    return rows[0]; 
};

module.exports = { markAsReadById };
const pool = require('../../db');

const GetNotificationByUserID = async (userId) => {
    const query = `
        SELECT *
        FROM notification
        WHERE user_id = $1
        ORDER BY created_at DESC
    `;

    const { rows } = await pool.query(query, [userId]);
    return rows;
};

module.exports = { GetNotificationByUserID };
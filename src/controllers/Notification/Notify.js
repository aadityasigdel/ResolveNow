const pool = require('../../db');

const GetNotificationByUserID = async (userId) => {
    try {
        const query = `
      SELECT *
      FROM notification
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;

        const { rows } = await pool.query(query, [userId]);
        return rows;
    } catch (error) {
        throw error;
    }
};

module.exports = { GetNotificationByUserID };

const pool = require('../../db');

//Get notifaction
const getNotificationByUserId = async (userId, page = 1, limit = 8) => {
    const offset = (page - 1) * limit;

    const dataQuery = `
        SELECT *
        FROM notification
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
    `;

    const countQuery = `
        SELECT COUNT(*) AS total
        FROM notification
        WHERE user_id = $1
    `;

    const [dataRes, countRes] = await Promise.all([
        pool.query(dataQuery, [userId, limit, offset]),
        pool.query(countQuery, [userId]),
    ]);

    return {
        data: dataRes.rows,
        total: parseInt(countRes.rows[0].total),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countRes.rows[0].total) / limit),
    };
};

module.exports = { getNotificationByUserId };
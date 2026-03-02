const pool = require("../../db");

const SearchUsers = async (query) => {
    try {
        const result = await pool.query(
            `
            SELECT
                user_id,
                name,
                email,
                CASE
                WHEN avatar IS NOT NULL
                THEN encode(avatar, 'base64')
                ELSE NULL
                END AS user_avatar
            FROM users
            WHERE name ILIKE $1
                OR email ILIKE $1
            LIMIT 10
            `,
            [`%${query}%`],
        );
        return result.rows;
    } catch (err) {
        console.error("Search error:", err.stack);
        throw err;
    }
};

module.exports = { SearchUsers };

const pool = require("../../db");

//Search user to add friends
const searchUsers = async (query) => {
    try {
        // Validate query parameter
        if (!query || typeof query !== "string" || query.trim().length === 0) {
            return [];
        }

        const trimmedQuery = query.trim();
        const result = await pool.query(
            `
            SELECT
                user_id,
                name,
                email,
                (avatar IS NOT NULL) AS has_avatar
            FROM users
            WHERE name ILIKE $1
                OR email ILIKE $1
            LIMIT 10
            `,
            [`%${trimmedQuery}%`],
        );
        return result.rows;
    } catch (err) {
        console.error("Search error:", err.stack);
        throw err;
    }
};

module.exports = { searchUsers };

const pool = require('../db.js');

/**
 * 
 * @param {number} complaintId 
 * @param {number} userId 
 */
const IncreaseVote = async (complaintId, userId) => {
    try {
        // Check if the user has already voted
        const checkQuery = `
            SELECT * FROM vote 
            WHERE user_id = $1 AND complaint_id = $2
        `;
        const { rows: existing } = await pool.query(checkQuery, [userId, complaintId]);

        if (existing.length > 0) {
            return { success: false, message: 'User has already voted' };
        }

        const insertQuery = `
            INSERT INTO vote (user_id, complaint_id)
            VALUES ($1, $2)
            RETURNING vote_id
        `;
        const { rows } = await pool.query(insertQuery, [userId, complaintId]);

        return { success: true, vote_id: rows[0].vote_id };
    } catch (err) {
        console.error('Error increasing vote:', err);
        throw err;
    }
};

module.exports = { IncreaseVote };

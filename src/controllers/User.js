const pool = require('../db.js');

const GetAllUsers = async () => {
    try {
        const result = await pool.query('SELECT * FROM users');
        return result.rows;
    } catch (err) {
        console.error('Database query error:', err.stack);
        throw err;
    }
};

const GetUserByID = async (userid) => {
    try {
        const result = await pool.query(
            'SELECT * FROM users WHERE user_id = $1',
            [userid]
        );
        return result.rows;
    } catch (err) {
        console.error('Database query error:', err.stack);
        throw err;
    }
};

module.exports = { GetAllUsers, GetUserByID };

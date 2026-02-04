const pool = require('../db.js');
const bcrypt = require('bcrypt');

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
            `SELECT 
                user_id,
                name,
                email,
                role,
                contact_number,
                address,
                org_type,
                org_description,
                profile_image,
                bio,
                created_at
             FROM users 
             WHERE user_id = $1`,
            [userid]
        );
        return result.rows[0];
    } catch (err) {
        console.error('Database query error:', err.stack);
        throw err;
    }
};


// controllers/User.js

const CreateUser = async (email, password, name) => {
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
        `INSERT INTO users (email, password, name, role)
     VALUES ($1, $2, $3, $4)
     RETURNING user_id, email, name`,
        [email, passwordHash, name, 'user']
    );
    return result.rows[0];
};

module.exports = { CreateUser };



module.exports = { GetAllUsers, GetUserByID, CreateUser };

// controllers/Auth/ForgotPassword.js
const pool = require("../../db");
const crypto = require("crypto");

const forgotPassword = async (email) => {
    const user = await pool.query(
        "SELECT user_id FROM users WHERE email=$1",
        [email]
    );

    if (user.rows.length === 0) return null;

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
        "DELETE FROM password_reset WHERE user_id=$1",
        [user.rows[0].user_id]
    );

    await pool.query(
        "INSERT INTO password_reset (user_id, token, expires) VALUES ($1,$2,$3)",
        [user.rows[0].user_id, token, expires]
    );

    console.log("Reset link:",
        `http://localhost:3000/reset-password?token=${token}`
    );

    return token; 
};


module.exports = { forgotPassword };

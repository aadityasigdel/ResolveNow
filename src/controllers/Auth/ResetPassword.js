// controllers/Auth/ResetPassword.js
const pool = require("../../db");
const bcrypt = require("bcrypt");

const resetPassword = async (token, newPassword) => {
    const result = await pool.query(
        "SELECT user_id FROM password_reset WHERE token=$1 AND expires > NOW()",
        [token]
    );

    if (result.rows.length === 0) return null;

    const hash = await bcrypt.hash(newPassword, 10);

    await pool.query(
        "UPDATE users SET password=$1 WHERE user_id=$2",
        [hash, result.rows[0].user_id]
    );

    await pool.query(
        "DELETE FROM password_reset WHERE token=$1",
        [token]
    );
    

    return true;
    
};

module.exports = { resetPassword };

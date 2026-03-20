const pool = require("../../db");
const crypto = require("crypto");
const transporter = require("../../utils/mailer");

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

  
    const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetLink = `${baseUrl}/resetpassword?token=${token}`;


    await transporter.sendMail({
        from: `"ResolveNow" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Password Reset",
        html: `
            <p>You requested a password reset.</p>
            <p>Click the link below (valid for 15 minutes):</p>
            <a href="${resetLink}">${resetLink}</a>
        `
    });

    console.log("✅ Password reset email sent to:", email);

    return token;
};

module.exports = { forgotPassword };

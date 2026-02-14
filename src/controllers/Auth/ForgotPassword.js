const pool = require("../../db");
const crypto = require("crypto");
const transporter = require("../../utils/mailer"); // just import the transporter

const forgotPassword = async (email) => {
    // 1️⃣ Find user
    const user = await pool.query(
        "SELECT user_id FROM users WHERE email=$1",
        [email]
    );

    if (user.rows.length === 0) return null;

    // 2️⃣ Create token & expiry
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 15 * 60 * 1000);

    // 3️⃣ Delete any old tokens
    await pool.query(
        "DELETE FROM password_reset WHERE user_id=$1",
        [user.rows[0].user_id]
    );

    // 4️⃣ Insert new token
    await pool.query(
        "INSERT INTO password_reset (user_id, token, expires) VALUES ($1,$2,$3)",
        [user.rows[0].user_id, token, expires]
    );

    // 5️⃣ Build reset link
    const resetLink = `http://localhost:3000/reset-password?token=${token}`;

    // 6️⃣ Send email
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

const pool = require("../../db");
const crypto = require("crypto");
const { sendEmail } = require("../../utils/sendgridMailer");

const forgotPassword = async (email) => {

    const user = await pool.query(
        "SELECT user_id FROM users WHERE email=$1",
        [email]
    );

    if (user.rows.length === 0) {
        console.log("⚠️ Password reset requested for non-existent email:", email);
        return null;
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Delete any existing tokens for this user
    await pool.query(
        "DELETE FROM password_reset WHERE user_id=$1",
        [user.rows[0].user_id]
    );

    // Insert new token
    await pool.query(
        "INSERT INTO password_reset (user_id, token, expires) VALUES ($1,$2,$3)",
        [user.rows[0].user_id, token, expires]
    );

    const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetLink = `${baseUrl}/resetpassword?token=${token}`;

    try {
        await sendEmail({
            to: email,
            subject: "Password Reset - ResolveNow",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                    <h2 style="color: #0EA5E9;">Password Reset Request</h2>
                    <p>You requested a password reset for your ResolveNow account.</p>
                    <p>Click the button below to reset your password. This link is valid for 15 minutes:</p>
                    <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background-color: #0EA5E9; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
                    <p style="margin-top: 20px;">Or copy and paste this link into your browser:</p>
                    <p style="word-break: break-all; color: #666;">${resetLink}</p>
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
                    <p style="font-size: 12px; color: #999;">If you did not request this, please ignore this email.</p>
                </div>
            `
        });
        console.log("✅ Password reset email sent to:", email);
    } catch (error) {
        console.error("❌ Failed to send password reset email:", error);
        throw error; // Re-throw to be handled by the router
    }

    return token;
};

module.exports = { forgotPassword };

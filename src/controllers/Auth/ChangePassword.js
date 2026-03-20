const pool = require('../../db');
const bcrypt = require('bcrypt');

const ChangePassword = async (req, res) => {
    try {
        const userId = req.user.user_id;
        const { oldPassword, newPassword } = req.body;

        if (!oldPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Old password and new password are required"
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 6 characters"
            });
        }

        // Fetch current user's password hash
        const result = await pool.query(
            'SELECT password FROM users WHERE user_id = $1',
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const user = result.rows[0];

        // If the user registered via Google, they might not have a password
        if (!user.password) {
            return res.status(400).json({
                success: false,
                message: "Account was created via a third-party provider (e.g. Google). Password changes are not applicable."
            });
        }

        // Verify old password
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Incorrect old password"
            });
        }

        // Hash new password
        const passwordHash = await bcrypt.hash(newPassword, 10);

        // Update database
        await pool.query(
            'UPDATE users SET password = $1 WHERE user_id = $2',
            [passwordHash, userId]
        );

        return res.status(200).json({
            success: true,
            message: "Password updated successfully"
        });

    } catch (err) {
        console.error("ChangePassword error:", err);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = { ChangePassword };

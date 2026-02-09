const pool = require('../db.js');

const EditProfile = async (userId, {
    name,
    contactNumber,
    address,
    avatar,
    bio
}) => {
    try {
        const updateQuery = `
            UPDATE users
            SET
                name = COALESCE($1, name),
                contact_number = COALESCE($2, contact_number),
                address = COALESCE($3, address),
                avatar = COALESCE($4, avatar),
                bio = COALESCE($5, bio)
            WHERE user_id = $6
            RETURNING user_id
        `;

        const { rows } = await pool.query(updateQuery, [
            name,
            contactNumber,
            address,
            avatar,
            bio,
            userId
        ]);

        if (rows.length === 0) {
            return { success: false, message: 'User not found' };
        }

        return {
            success: true,
            message: 'Profile updated successfully'
        };

    } catch (error) {
        console.error('Error updating user profile:', error);
        throw error;
    }
};

module.exports = { EditProfile };

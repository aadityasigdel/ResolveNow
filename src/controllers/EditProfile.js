const pool = require('../db.js');

//Edit user Profile
const EditProfile = async (
    userId,
    {
        name,
        contactNumber,
        address,
        avatar, 
        bio
    }
) => {
    try {
        const updateQuery = `
            UPDATE users
            SET
                name = COALESCE($1, name),
                contact_number = COALESCE($2, contact_number),
                address = COALESCE($3, address),
                avatar = COALESCE($4::bytea, avatar),
                bio = COALESCE($5, bio)
            WHERE user_id = $6
            RETURNING user_id
        `;

        const values = [
            name ?? null,
            contactNumber ?? null,
            address ?? null,
            avatar ?? null, 
            bio ?? null,
            userId
        ];

        const { rows } = await pool.query(updateQuery, values);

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
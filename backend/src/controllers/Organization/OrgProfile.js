const pool = require('../../db.js');

//Get organization by ID
const getOrgById = async (user_id) => {
    const res = await pool.query(
        `SELECT 
      user_id, name, email, role, contact_number, address, org_type, org_description, bio, 
      CASE WHEN avatar IS NOT NULL THEN encode(avatar, 'base64') ELSE NULL END AS avatar, created_at
      FROM users
      WHERE user_id = $1`,
        [user_id]
    );
    return res.rows[0];
};

//Update  organization profile
const updateOrgProfile = async (user_id, data) => {
    const {
        name,
        contact_number,
        address,
        bio,
        avatar,
        org_type,
        org_description,
    } = data;

    const res = await pool.query(
        `UPDATE users
         SET name = $1,
             contact_number = $2,
             address = $3,
             bio = $4,
             avatar = $5,
             org_type = $6,
             org_description = $7
         WHERE user_id = $8
           AND role = 'Organization'
         RETURNING 
             user_id,
             name,
             email,
             role,
             contact_number,
             address,
             bio,
             CASE WHEN avatar IS NOT NULL THEN encode(avatar, 'base64') ELSE NULL END AS avatar,
             org_type,
             org_description`,
        [
            name,
            contact_number,
            address,
            bio,
            avatar,
            org_type,
            org_description,
            user_id,
        ]
    );

    return res.rows[0];
};



module.exports = { updateOrgProfile, getOrgById };
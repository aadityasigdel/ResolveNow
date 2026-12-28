const pool = require('../../db.js');

const createComplaint = async (data) => {
    const {
        user_id,
        title,
        description,
        category,
        priority,
        latitude,
        longitude,
        address,
        img_proof
    } = data;

    const result = await pool.query(
        `INSERT INTO complaint 
        (user_id, title, description, category, priority, latitude, longitude, address, img_proof)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        RETURNING *`,
        [
            user_id,
            title,
            description,
            category,
            priority,
            latitude,
            longitude,
            address,
            img_proof
        ]
    );

    return result.rows[0];
};

module.exports = { createComplaint };

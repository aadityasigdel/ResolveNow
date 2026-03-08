const pool = require("../../db");

// Get all complaints with pagination 
const getAllComplaints = async (page = 1, limit = 10) => {
    const offset = (page - 1) * limit;

    const complaintsResult = await pool.query(
        `
        SELECT 
            complaint_id, user_id, title, description, category, 
            priority, status, submission_date, latitude, longitude, address,
            (img_proof IS NOT NULL) AS has_image
        FROM complaint
        ORDER BY submission_date DESC
        LIMIT $1 OFFSET $2
        `,
        [limit, offset]
    );

    const totalResult = await pool.query(
        `SELECT COUNT(*) FROM complaint`
    );

    return {
        complaints: complaintsResult.rows,
        total: parseInt(totalResult.rows[0].count, 10),
    };
};

// Get single complaint 
const getComplaintById = async (id) => {
    const query = `
        SELECT 
            c.*,
            u.name AS user_name,
            u.email AS user_email,
            u.contact_number,
            u.org_type,
            u.org_description
        FROM complaint c
        JOIN users u 
            ON c.user_id = u.user_id
        WHERE c.complaint_id = $1
    `;

    const { rows } = await pool.query(query, [id]);

    return rows[0] || null;
};

// Update complaint
const updateComplaint = async (id, data) => {
    const {
        title,
        description,
        category,
        priority,
        status,
        latitude,
        longitude,
        address,
        img_proof,
        resolution_date
    } = data;

    const query = `
        UPDATE complaint
        SET
            title = COALESCE($1, title),
            description = COALESCE($2, description),
            category = COALESCE($3, category),
            priority = COALESCE($4, priority),
            status = COALESCE($5, status),
            latitude = COALESCE($6, latitude),
            longitude = COALESCE($7, longitude),
            address = COALESCE($8, address),
            img_proof = COALESCE($9, img_proof),
            resolution_date = COALESCE($10, resolution_date)
        WHERE complaint_id = $11
        RETURNING *
    `;

    const values = [
        title ?? null,
        description ?? null,
        category ?? null,
        priority ?? null,
        status ?? null,
        latitude ?? null,
        longitude ?? null,
        address ?? null,
        img_proof ?? null,
        resolution_date ?? null,
        id
    ];

    const { rows } = await pool.query(query, values);
    return rows[0] || null;
};

// Delete complaint
const deleteComplaint = async (id) => {
    const query = `
        DELETE FROM complaint
        WHERE complaint_id = $1
        RETURNING *
    `;

    const { rows } = await pool.query(query, [id]);
    return rows[0] || null;
};

module.exports = {
    getAllComplaints,
    getComplaintById,
    updateComplaint,
    deleteComplaint
};
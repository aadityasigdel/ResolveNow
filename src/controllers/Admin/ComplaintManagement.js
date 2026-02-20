const pool = require("../../db");

// Get all complaints with pagination
const getAllComplaints = async (page = 1, limit = 10) => {
    const offset = (page - 1) * limit;

    const complaintsResult = await pool.query(
        `
        SELECT 
            c.*, 
            u.name AS user_name, 
            u.email AS user_email
        FROM complaint c
        JOIN users u ON c.user_id = u.user_id
        ORDER BY c.submission_date DESC
        LIMIT $1 OFFSET $2
        `,
        [limit, offset]
    );

    const totalResult = await pool.query(
        `SELECT COUNT(*) FROM complaint`
    );

    return {
        complaints: complaintsResult.rows,
        total: parseInt(totalResult.rows[0].count, 10)
    };
};

// Get a single complaint by ID
const getComplaintById = async (id) => {
    const query = `
        SELECT 
            c.*, 
            u.name AS user_name,
            u.email AS user_email
        FROM complaint c
        JOIN users u ON c.user_id = u.user_id
        WHERE c.complaint_id = $1
    `;

    const { rows } = await pool.query(query, [id]);
    return rows[0] || null;
};

// Update complaint details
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
        img_proof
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
            updated_at = NOW()
        WHERE complaint_id = $10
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
        id
    ];

    const { rows } = await pool.query(query, values);
    return rows[0] || null;
};

// Delete a complaint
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

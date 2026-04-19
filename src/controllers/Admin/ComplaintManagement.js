const pool = require("../../db");
const logAdminAction = require("../../utils/adminLogger");


// Get all complaints with filters and pagination
const getAllComplaints = async (page = 1, limit = 10, filters = {}) => {
    const { search, status, category, date } = filters;
    const offset = (page - 1) * limit;

    let query = `
        SELECT 
            complaint_id, user_id, title, description, category, 
            priority, status, submission_date, latitude, longitude, address,
            (img_proof IS NOT NULL) AS has_image
        FROM complaint
        WHERE status <> 'Removed'
    `;
    const values = [];
    let paramIndex = 1;

    // Validate and sanitize search parameter
    if (search && typeof search === "string" && search.trim().length > 0) {
        query += ` AND (title ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`;
        values.push(`%${search.trim()}%`);
        paramIndex++;
    }

    // Validate status parameter
    if (status && typeof status === "string" && status.trim().length > 0) {
        query += ` AND status = $${paramIndex}`;
        values.push(status.trim().toLowerCase());
        paramIndex++;
    }

    // Validate category parameter
    if (category && typeof category === "string" && category.trim().length > 0) {
        query += ` AND category = $${paramIndex}`;
        values.push(category.trim());
        paramIndex++;
    }

    if (date) {
        const today = new Date();
        let dateValue;
        if (date === "today") {
            query += ` AND submission_date >= CURRENT_DATE`;
        } else if (date === "week") {
            query += ` AND submission_date >= CURRENT_DATE - INTERVAL '7 days'`;
        } else if (date === "month") {
            query += ` AND submission_date >= CURRENT_DATE - INTERVAL '30 days'`;
        }
    }

    const countQuery = `SELECT COUNT(*) FROM (${query}) AS filtered_complaints`;
    const countValues = [...values];

    query += ` ORDER BY submission_date DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    values.push(limit, offset);

    const complaintsResult = await pool.query(query, values);
    const totalResult = await pool.query(countQuery, countValues);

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
            (CASE WHEN c.img_proof IS NOT NULL THEN encode(c.img_proof, 'base64') ELSE NULL END) AS img_proof_base64,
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
const updateComplaint = async (id, data, adminId) => {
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
    
    if (rows[0] && adminId) {
        await logAdminAction(adminId, 'UPDATE_COMPLAINT', `Updated complaint #${id} with status: ${status || 'unchanged'}`);
    }

    return rows[0] || null;
};


// Delete complaint
const deleteComplaint = async (id, adminId) => {
    const query = `
        DELETE FROM complaint
        WHERE complaint_id = $1
        RETURNING *
    `;

    const { rows } = await pool.query(query, [id]);
    
    if (rows[0] && adminId) {
        await logAdminAction(adminId, 'DELETE_COMPLAINT', `Deleted complaint #${id} titled: "${rows[0].title}"`);
    }

    return rows[0] || null;
};


module.exports = {
    getAllComplaints,
    getComplaintById,
    updateComplaint,
    deleteComplaint
};
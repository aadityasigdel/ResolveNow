const pool = require('../db');

//create feedback/Review
const CreateFeedback = async (
    userId,
    complaintId,
    organizationId,
    rating,
    comment
) => {
    try {
        const insertQuery = `
            INSERT INTO feedback (
                user_id,
                complaint_id,
                organization_id,
                rating,
                comment
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING feedback_id
        `;

        const values = [
            Number(userId),
            complaintId ? Number(complaintId) : null,
            organizationId ? Number(organizationId) : null,
            rating ? Number(rating) : null,
            comment || null
        ];

        const { rows } = await pool.query(insertQuery, values);

        return {
            success: true,
            feedback_id: rows[0].feedback_id
        };
    } catch (err) {
        console.error('Error creating feedback:', err);
        throw err;
    }
};

module.exports = { CreateFeedback };

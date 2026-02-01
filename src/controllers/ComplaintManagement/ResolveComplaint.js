const pool = require('../../db');

const ResolveComplaint = async (complaintId) => {
    // 1. Resolve complaint
    const result = await pool.query(
        `UPDATE complaint 
         SET status = 'Resolved',
             resolution_date = NOW()
         WHERE complaint_id = $1
         RETURNING *`,
        [complaintId]
    );

    if (result.rowCount === 0) {
        throw new Error("Complaint not found");
    }

    const complaint = result.rows[0];
    const userId = complaint.user_id;

    // 2. Create notification
    await pool.query(
        `INSERT INTO notification (user_id, complaint_id, type, message)
         VALUES ($1, $2, 'complaint_resolved', 'Your complaint has been resolved')`,
        [userId, complaintId]
    );

    return {
        success: true,
        message: "Complaint marked as resolved",
        data: complaint
    };
};

module.exports = { ResolveComplaint };

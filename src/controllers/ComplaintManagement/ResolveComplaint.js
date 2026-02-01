const pool = require('../../db');

const ResolveComplaint = async (complaintId) => {
    const result = await pool.query(
        `UPDATE complaint 
         SET status = 'resolved', resolution_date = NOW()
         WHERE complaint_id = $1
         RETURNING *`,
        [complaintId]
    );

    if (result.rowCount === 0) {
        throw new Error("Complaint not found");
    }

    return {
        success: true,
        message: "Complaint marked as resolved",
        data: result.rows[0]
    };
};

module.exports = { ResolveComplaint };

const pool = require('../../db');

const DeleteComplaint = async (complaintId, userId) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Verify the complaint exists and the caller is the owner
        const complaintCheck = await client.query(
            `SELECT complaint_id, user_id FROM complaint WHERE complaint_id = $1`,
            [complaintId]
        );

        if (complaintCheck.rowCount === 0) {
            throw new Error("Complaint not found");
        }

        if (complaintCheck.rows[0].user_id !== userId) {
            throw new Error("You are not authorized to delete this complaint");
        }

        // Delete the complaint (cascades to related records if FK constraints are set)
        const result = await client.query(
            `DELETE FROM complaint WHERE complaint_id = $1 RETURNING *`,
            [complaintId]
        );

        await client.query("COMMIT");

        return result.rows[0];

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

module.exports = { DeleteComplaint };

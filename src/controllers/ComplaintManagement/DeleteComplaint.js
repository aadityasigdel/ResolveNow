const pool = require('../../db');

const DeleteComplaint = async (complaintId, userId) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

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


        await client.query(
            `DELETE FROM vote WHERE complaint_id = $1`,
            [complaintId]
        );

        await client.query(
            `DELETE FROM feedback WHERE complaint_id = $1`,
            [complaintId]
        );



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
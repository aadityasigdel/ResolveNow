const pool = require("../../db");

const ReportComplaint = async (complaintId, organizationId, reportedBy) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");
        

        // ✅ Check complaint exists
        const complaintExists = await client.query(
            `SELECT complaint_id, status 
             FROM complaint 
             WHERE complaint_id = $1`,
            [complaintId]
        );

        if (complaintExists.rowCount === 0) {
            throw new Error("Complaint not found");
        }

        if (complaintExists.rows[0].status === "Resolved") {
            throw new Error("Resolved complaints cannot be reported");
        }

        // ✅ Check duplicate report
        const exists = await client.query(
            `SELECT report_id 
             FROM complaint_report
             WHERE complaint_id = $1
             AND reported_by = $2`,
            [complaintId, reportedBy]
        );

        if (exists.rowCount > 0) {
            throw new Error("You have already reported this complaint");
        }

        // ✅ Insert report
        const result = await client.query(
            `INSERT INTO complaint_report
             (complaint_id, organization_id, reported_by)
             VALUES ($1,$2,$3)
             RETURNING *`,
            [complaintId, organizationId, reportedBy]
        );

        const report = result.rows[0];

        // ✅ Update complaint status safely
        await client.query(
            `UPDATE complaint
             SET status = 'Reported'
             WHERE complaint_id = $1
             AND status != 'Resolved'`,
            [complaintId]
        );

        // ✅ Create notification
        await client.query(
            `INSERT INTO notification 
             (user_id, complaint_id, type, message)
             VALUES ($1, $2, 'complaint_reported',
             'A new complaint has been reported to your organization')`,
            [organizationId, complaintId]
        );

        await client.query("COMMIT");

        return report;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
};

module.exports = { ReportComplaint };
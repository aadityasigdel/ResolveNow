const pool = require("../../db");

// Generate report snapshots
const generateReportSnapshot = async (
    reportTypeId,
    generatedBy,
    options = {}
) => {
    let snapshotData;
    let dateFilter = "";
    let values = [];
    let valueIndex = 1;

    let periodStart = null;
    let periodEnd = null;

    const { startDate, endDate, timeframe } = options;

    if (startDate && endDate) {
        dateFilter = `AND c.submission_date BETWEEN $${valueIndex} AND $${valueIndex + 1}`;
        values.push(startDate, endDate);
        valueIndex += 2;

        periodStart = startDate;
        periodEnd = endDate;
    }
 
    else if (timeframe && timeframe !== "all") {
        periodEnd = new Date(); 

        switch (timeframe) {
            case "weekly":
                dateFilter = `AND c.submission_date >= NOW() - INTERVAL '7 days'`;
                periodStart = new Date();
                periodStart.setDate(periodStart.getDate() - 7);
                break;

            case "monthly":
                dateFilter = `AND c.submission_date >= NOW() - INTERVAL '1 month'`;
                periodStart = new Date();
                periodStart.setMonth(periodStart.getMonth() - 1);
                break;

            case "yearly":
                dateFilter = `AND c.submission_date >= NOW() - INTERVAL '1 year'`;
                periodStart = new Date();
                periodStart.setFullYear(periodStart.getFullYear() - 1);
                break;
        }
    }

    switch (reportTypeId) {
        case 1: // Most Voted Complaints
            {
                const { rows } = await pool.query(
                    `
                SELECT c.complaint_id, c.title, COUNT(v.vote_id) AS total_votes
                FROM complaint c
                LEFT JOIN vote v ON c.complaint_id = v.complaint_id
                WHERE 1=1 ${dateFilter}
                GROUP BY c.complaint_id
                ORDER BY total_votes DESC
                LIMIT 10
                `,
                    values
                );
                snapshotData = rows;
            }
            break;

        case 2: // Fastest Resolved Complaints
            {
                const { rows } = await pool.query(
                    `
                SELECT c.complaint_id, c.title, u.name AS user_name,
                       EXTRACT(EPOCH FROM (c.resolution_date - c.submission_date))/3600 AS resolve_hours
                FROM complaint c
                JOIN users u ON c.user_id = u.user_id
                WHERE c.resolution_date IS NOT NULL ${dateFilter}
                ORDER BY resolve_hours ASC
                LIMIT 10
                `,
                    values
                );
                snapshotData = rows;
            }
            break;

        case 3: // Most Declined Complaints (listing them individually as per user's request for message/org)
            {
                const { rows } = await pool.query(
                    `
                SELECT cr.report_id, 
                       u1.name AS reporter_name, 
                       cr.decline_reason AS decline_message, 
                       u2.name AS organization_name,
                       c.title AS complaint_title
                FROM complaint_report cr
                JOIN users u1 ON cr.reported_by = u1.user_id
                JOIN users u2 ON cr.organization_id = u2.user_id
                JOIN complaint c ON cr.complaint_id = c.complaint_id
                WHERE cr.report_status = 'Declined' ${dateFilter}
                ORDER BY cr.created_at DESC
                LIMIT 10
                `,
                    values
                );
                snapshotData = rows;
            }
            break;

        case 4: // Organization who resolved most complaints
            {
                const { rows } = await pool.query(
                    `
                SELECT u.name AS user_name, COUNT(*) AS solved_count
                FROM complaint c
                JOIN users u ON c.user_id = u.user_id
                WHERE c.status = 'Resolved' ${dateFilter}
                GROUP BY u.name
                ORDER BY solved_count DESC
                LIMIT 10
                `,
                    values
                );
                snapshotData = rows;
            }
            break;

        default:
            throw new Error("Invalid report type");
    }


    const { rows } = await pool.query(
        `
        INSERT INTO report_snapshot(
            report_type_id,
            generated_by,
            snapshot_data,
            period_start,
            period_end
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,
        [
            reportTypeId,
            generatedBy,
            JSON.stringify(snapshotData),
            periodStart,
            periodEnd
        ]
    );

    return rows[0];
};

const getAllReports = async () => {
    const { rows } = await pool.query(`
        SELECT *
        FROM report_snapshot
        ORDER BY generated_at DESC
    `);

    return rows;
};

const deleteReportSnapshot = async (snapshotId) => {
    const { rows } = await pool.query(
        `DELETE FROM report_snapshot WHERE snapshot_id = $1 RETURNING *`,
        [snapshotId]
    );

    return rows[0] || null;
};

module.exports = {
    generateReportSnapshot,
    getAllReports,
    deleteReportSnapshot,
};
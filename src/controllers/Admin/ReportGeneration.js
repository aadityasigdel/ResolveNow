const pool = require("../../db");

// Generate report snapshots
const generateReportSnapshot = async (reportTypeId, generatedBy, timeframe = 'all') => {
    let snapshotData;
    let dateFilter = '';

    if (timeframe !== 'all') {
        const now = new Date();
        switch (timeframe) {
            case 'weekly':
                dateFilter = `AND c.submission_date >= NOW() - INTERVAL '7 days'`;
                break;
            case 'monthly':
                dateFilter = `AND c.submission_date >= NOW() - INTERVAL '1 month'`;
                break;
            case 'yearly':
                dateFilter = `AND c.submission_date >= NOW() - INTERVAL '1 year'`;
                break;
        }
    }

    switch (reportTypeId) {
        case 1: // Most Voted Complaints
            {
                const { rows } = await pool.query(`
                    SELECT c.complaint_id, c.title, COUNT(v.vote_id) AS total_votes
                    FROM complaint c
                    LEFT JOIN vote v ON c.complaint_id = v.complaint_id
                    WHERE 1=1 ${dateFilter}
                    GROUP BY c.complaint_id
                    ORDER BY total_votes DESC
                    LIMIT 10
                `);
                snapshotData = rows;
            }
            break;

        case 2: // Fastest Resolved Complaints (average resolve time per user)
            {
                const { rows } = await pool.query(`
                    SELECT u.name AS user_name,
                        AVG(EXTRACT(EPOCH FROM (c.resolution_date - c.submission_date))/3600/24) AS avg_resolve_days
                    FROM complaint c
                    JOIN users u ON c.user_id = u.user_id
                    WHERE c.resolution_date IS NOT NULL ${dateFilter}
                    GROUP BY u.name
                    ORDER BY avg_resolve_days ASC
                    LIMIT 10
                `);
                snapshotData = rows;
            }
            break;

        case 3: // Most Declined Complaints (by reporter)
            {
                const { rows } = await pool.query(`
                    SELECT u.name AS reporter_name, COUNT(cr.report_status) AS declined_count
                    FROM complaint_report cr
                    JOIN users u ON cr.reported_by = u.user_id
                    JOIN complaint c ON cr.complaint_id = c.complaint_id
                    WHERE cr.report_status = 'Declined' ${dateFilter}
                    GROUP BY u.name
                    ORDER BY declined_count DESC
                    LIMIT 10
                `);
                snapshotData = rows;
            }
            break;

        case 4: // Users who resolved most complaints
            {
                const { rows } = await pool.query(`
                    SELECT u.name AS user_name, COUNT(*) AS solved_count
                    FROM complaint c
                    JOIN users u ON c.user_id = u.user_id
                    WHERE c.status = 'Resolved' ${dateFilter}
                    GROUP BY u.name
                    ORDER BY solved_count DESC
                    LIMIT 10
                `);
                snapshotData = rows;
            }
            break;

        default:
            throw new Error("Invalid report type");
    }

    const { rows } = await pool.query(`
        INSERT INTO report_snapshot(report_type_id, generated_by, snapshot_data)
        VALUES ($1, $2, $3)
        RETURNING *
    `, [reportTypeId, generatedBy, JSON.stringify(snapshotData)]);

    return rows[0];
};

module.exports = {
    generateReportSnapshot
};
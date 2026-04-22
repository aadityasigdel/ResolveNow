const pool = require("../../db");

const REPORT_DEFINITIONS = {
    1: {
        name: "Most Voted Complaints",
        description: "Highlights complaints receiving the highest community engagement.",
        timeframeColumn: "c.submission_date",
    },
    2: {
        name: "Fastest Resolved Complaints",
        description: "Shows complaints resolved in the least amount of time.",
        timeframeColumn: "c.resolution_date",
    },
    3: {
        name: "Most Declined Complaints",
        description: "Shows complaints that were declined most frequently by organizations.",
        timeframeColumn: "cr.created_at",
    },
    4: {
        name: "Top Resolving Organizations",
        description: "Ranks organizations by resolved complaint volume and speed.",
        timeframeColumn: "c.resolution_date",
    },
};

const normalizeDateForPeriod = (value, endOfDay = false) => {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        throw new Error("Invalid date format. Use a valid ISO date.");
    }

    if (endOfDay) {
        parsed.setHours(23, 59, 59, 999);
    } else {
        parsed.setHours(0, 0, 0, 0);
    }

    return parsed;
};

const buildDateFilter = (options, columnReference) => {
    const { startDate, endDate, timeframe } = options;
    const values = [];
    let dateFilter = "";
    let periodStart = null;
    let periodEnd = null;

    if (startDate && endDate) {
        periodStart = normalizeDateForPeriod(startDate);
        periodEnd = normalizeDateForPeriod(endDate, true);
        dateFilter = `AND ${columnReference} BETWEEN $1 AND $2`;
        values.push(periodStart, periodEnd);
        return { dateFilter, values, periodStart, periodEnd, periodLabel: "custom" };
    }

    if (timeframe && timeframe !== "all") {
        periodEnd = new Date();

        switch (timeframe) {
            case "weekly":
                dateFilter = `AND ${columnReference} >= NOW() - INTERVAL '7 days'`;
                periodStart = new Date();
                periodStart.setDate(periodStart.getDate() - 7);
                break;
            case "monthly":
                dateFilter = `AND ${columnReference} >= NOW() - INTERVAL '1 month'`;
                periodStart = new Date();
                periodStart.setMonth(periodStart.getMonth() - 1);
                break;
            case "yearly":
                dateFilter = `AND ${columnReference} >= NOW() - INTERVAL '1 year'`;
                periodStart = new Date();
                periodStart.setFullYear(periodStart.getFullYear() - 1);
                break;
            default:
                throw new Error("Invalid timeframe. Use all, weekly, monthly, or yearly.");
        }
    }

    return {
        dateFilter,
        values,
        periodStart,
        periodEnd,
        periodLabel: timeframe || "all",
    };
};

const toNumber = (value) => Number(value || 0);

const buildReportInsights = (reportTypeId, rows) => {
    if (!rows.length) {
        return {
            headline: "No matching records found for the selected filters.",
            keyMetrics: {},
            insights: ["Try widening the date range or using timeframe = all to include more data."],
        };
    }

    if (reportTypeId === 1) {
        const totalVotes = rows.reduce((sum, row) => sum + toNumber(row.total_votes), 0);
        const top = rows[0];
        const share = totalVotes > 0
            ? ((toNumber(top.total_votes) / totalVotes) * 100).toFixed(1)
            : "0.0";

        return {
            headline: `Top complaint \"${top.title}\" leads with ${top.total_votes} votes.`,
            keyMetrics: {
                complaintsRanked: rows.length,
                totalVotesAcrossRanked: totalVotes,
                averageVotesPerComplaint: Number((totalVotes / rows.length).toFixed(2)),
                topComplaintVoteSharePercent: Number(share),
            },
            insights: [
                `${rows.length} complaint(s) are included in the vote ranking.`,
                `Top complaint contributes ${share}% of total votes among ranked complaints.`,
            ],
        };
    }

    if (reportTypeId === 2) {
        const hours = rows.map((row) => Number(row.resolve_hours || 0));
        const avg = hours.reduce((sum, v) => sum + v, 0) / hours.length;
        const fastest = rows[0];
        const slowest = rows[rows.length - 1];

        return {
            headline: `Fastest resolution is ${fastest.resolve_hours} hour(s) for \"${fastest.title}\".`,
            keyMetrics: {
                complaintsAnalyzed: rows.length,
                averageResolutionHours: Number(avg.toFixed(2)),
                fastestResolutionHours: Number(fastest.resolve_hours),
                slowestResolutionHours: Number(slowest.resolve_hours),
            },
            insights: [
                `Average resolution time in this result set is ${avg.toFixed(2)} hour(s).`,
                `Resolution spread ranges from ${fastest.resolve_hours} to ${slowest.resolve_hours} hour(s).`,
            ],
        };
    }

    if (reportTypeId === 3) {
        const totalDeclines = rows.reduce((sum, row) => sum + toNumber(row.declined_complaints), 0);
        const top = rows[0];
        const share = totalDeclines > 0
            ? ((toNumber(top.declined_complaints) / totalDeclines) * 100).toFixed(1)
            : "0.0";

        return {
            headline: `\"${top.organization_name}\" has the most declined complaints (${top.declined_complaints}).`,
            keyMetrics: {
                organizationsRanked: rows.length,
                totalDeclinedReports: totalDeclines,
                highestOrganizationDeclineCount: Number(top.declined_complaints),
                topOrganizationDeclineSharePercent: Number(share),
            },
            insights: [
                `Top organization contributes ${share}% of declined complaints in this ranking.`,
                `Use this ranking to review decline quality and organization handling patterns.`,
            ],
        };
    }

    const totalResolved = rows.reduce((sum, row) => sum + toNumber(row.resolved_count), 0);
    const top = rows[0];
    const avgHours = rows
        .map((row) => Number(row.avg_resolution_hours || 0))
        .filter((value) => value > 0);
    const averageOrgResolutionHours = avgHours.length
        ? Number((avgHours.reduce((sum, v) => sum + v, 0) / avgHours.length).toFixed(2))
        : 0;

    return {
        headline: `\"${top.organization_name}\" leads with ${top.resolved_count} resolved complaint(s).`,
        keyMetrics: {
            organizationsRanked: rows.length,
            totalResolvedByRankedOrganizations: totalResolved,
            topOrganizationResolvedCount: Number(top.resolved_count),
            averageOrganizationResolutionHours: averageOrgResolutionHours,
        },
        insights: [
            `${rows.length} organization(s) are ranked by resolved complaint volume.`,
            averageOrgResolutionHours
                ? `Average organization-level resolution speed is ${averageOrgResolutionHours} hour(s).`
                : "Resolution speed data is not available for all organizations in this set.",
        ],
    };
};

const buildSnapshotPayload = (reportTypeId, rows, options, periodStart, periodEnd, periodLabel) => {
    const reportDefinition = REPORT_DEFINITIONS[reportTypeId];
    const analysis = buildReportInsights(reportTypeId, rows);

    return {
        reportName: reportDefinition.name,
        reportDescription: reportDefinition.description,
        period: {
            timeframe: periodLabel,
            startDate: periodStart,
            endDate: periodEnd,
        },
        filters: {
            startDate: options.startDate || null,
            endDate: options.endDate || null,
            timeframe: options.timeframe || "all",
        },
        analysis,
        rows,
    };
};

// Generate report 
const generateReportSnapshot = async (
    reportTypeId,
    generatedBy,
    options = {}
) => {
    const reportDefinition = REPORT_DEFINITIONS[reportTypeId];
    if (!reportDefinition) {
        throw new Error("Invalid report type");
    }

    const {
        dateFilter,
        values,
        periodStart,
        periodEnd,
        periodLabel,
    } = buildDateFilter(options, reportDefinition.timeframeColumn);

    let reportRows;

    switch (reportTypeId) {
        case 1:
            {
                const { rows } = await pool.query(
                    `
                SELECT
                    c.complaint_id,
                    c.title,
                    c.category,
                    c.status,
                    COUNT(v.vote_id)::int AS total_votes
                FROM complaint c
                LEFT JOIN vote v ON c.complaint_id = v.complaint_id
                WHERE 1=1 ${dateFilter}
                GROUP BY c.complaint_id, c.title, c.category, c.status
                ORDER BY total_votes DESC, c.complaint_id DESC
                LIMIT 10
                `,
                    values
                );
                reportRows = rows;
            }
            break;

        case 2:
            {
                const { rows } = await pool.query(
                    `
                SELECT
                    c.complaint_id,
                    c.title,
                    u.name AS complainant_name,
                    ROUND(EXTRACT(EPOCH FROM (c.resolution_date - c.submission_date)) / 3600.0, 2) AS resolve_hours,
                    c.submission_date,
                    c.resolution_date
                FROM complaint c
                JOIN users u ON c.user_id = u.user_id
                WHERE c.resolution_date IS NOT NULL ${dateFilter}
                ORDER BY resolve_hours ASC
                LIMIT 10
                `,
                    values
                );
                reportRows = rows;
            }
            break;

        case 3:
            {
                const { rows } = await pool.query(
                    `
                SELECT
                    cr.organization_id,
                    u.name AS organization_name,
                    COUNT(DISTINCT c.complaint_id)::int AS declined_complaints,
                    COUNT(cr.report_id)::int AS declined_reports,
                    MAX(cr.created_at) AS latest_declined_at
                FROM complaint_report cr
                JOIN users u ON cr.organization_id = u.user_id
                JOIN complaint c ON cr.complaint_id = c.complaint_id
                WHERE cr.report_status = 'Declined' ${dateFilter}
                GROUP BY cr.organization_id, u.name
                ORDER BY declined_complaints DESC, declined_reports DESC, latest_declined_at DESC
                LIMIT 10
                `,
                    values
                );
                reportRows = rows;
            }
            break;

        case 4:
            {
                const { rows } = await pool.query(
                    `
                SELECT
                    cr.organization_id,
                    u.name AS organization_name,
                    COUNT(DISTINCT c.complaint_id)::int AS resolved_count,
                    ROUND(AVG(EXTRACT(EPOCH FROM (c.resolution_date - c.submission_date)) / 3600.0), 2) AS avg_resolution_hours
                FROM complaint_report cr
                JOIN complaint c ON cr.complaint_id = c.complaint_id
                JOIN users u ON cr.organization_id = u.user_id
                WHERE c.status = 'Resolved'
                  AND c.resolution_date IS NOT NULL
                  AND cr.report_status IN ('Noticed', 'Approved')
                  ${dateFilter}
                GROUP BY cr.organization_id, u.name
                ORDER BY resolved_count DESC, avg_resolution_hours ASC NULLS LAST
                LIMIT 10
                `,
                    values
                );
                reportRows = rows;
            }
            break;
    }

    const snapshotData = buildSnapshotPayload(
        reportTypeId,
        reportRows || [],
        options,
        periodStart,
        periodEnd,
        periodLabel
    );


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
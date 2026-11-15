import { Calendar, Download, FileText, Trash2 } from "lucide-react";

export default function SnapshotGrid({
    snapshots,
    reportTypes,
    downloadSnapshot,
    downloadPDFSnapshot,
    onDelete,
}) {
    if (!snapshots.length) {
        return (
            <div className="empty-state" role="status">
                No Snapshots Yet
            </div>
        );
    }

    const formatDate = (date) => {
        if (!date) return "All Time";
        return new Date(date).toLocaleDateString();
    };

    const getSnapshotPayload = (snapshotData) => {
        if (!snapshotData) return null;

        if (typeof snapshotData === "string") {
            try {
                const parsed = JSON.parse(snapshotData);
                return parsed && typeof parsed === "object" ? parsed : null;
            } catch {
                return null;
            }
        }

        return typeof snapshotData === "object" && !Array.isArray(snapshotData)
            ? snapshotData
            : null;
    };

    const getReportTypeLabel = (reportTypeId) => {
        return reportTypes[reportTypeId]?.name || `Report Type ${reportTypeId}`;
    };

    const getSnapshotMetric = (item, reportTypeId) => {
        if (reportTypeId === 1) {
            const votes = Number(item.total_votes ?? item.vote_count);
            if (Number.isFinite(votes)) {
                return { value: `${votes}`, label: "votes", color: "blue" };
            }
        }

        if (reportTypeId === 2) {
            const hours = Number(item.resolve_hours ?? item.avg_resolve_hours);
            if (Number.isFinite(hours)) {
                return {
                    value: `${Math.round(hours)}`,
                    label: "hrs",
                    color: "green",
                };
            }
        }

        if (reportTypeId === 3) {
            const declines = Number(
                item.declined_complaints ??
                    item.declined_count ??
                    item.total_declines,
            );
            if (Number.isFinite(declines)) {
                return {
                    value: `${declines}`,
                    label: "declined",
                    color: "red",
                };
            }
        }

        if (reportTypeId === 4) {
            const solved = Number(item.solved_count ?? item.resolved_count);
            if (Number.isFinite(solved)) {
                return {
                    value: `${solved}`,
                    label: "resolved",
                    color: "green",
                };
            }
        }

        return null;
    };

    const getMetricClass = (color) => {
        if (color === "green") return "status-pill--success";
        if (color === "red") return "status-pill--danger";
        return "status-pill--info";
    };

    const getEntryHeading = (item, reportTypeId) => {
        if (reportTypeId === 4) {
            return (
                item.organization_name ||
                item.user_name ||
                "Organization"
            );
        }

        if (reportTypeId === 3) {
            return (
                item.organization_name ||
                item.complaint_title ||
                item.title ||
                "Organization"
            );
        }

        return item.title || item.complaint_title || "Complaint";
    };

    return (
        <div className="grid md:grid-cols-3 gap-4">
            {snapshots.map((s) => {
                const reportTypeId = Number(s.report_type_id);
                const Icon = reportTypes[reportTypeId]?.icon || FileText;
                const payload = getSnapshotPayload(s.snapshot_data);
                const snapshotRows = payload?.rows
                    ? payload.rows
                    : Array.isArray(s.snapshot_data)
                      ? s.snapshot_data
                      : [];
                const metricAnalysis = payload?.analysis || null;
                const periodStart = payload?.period?.startDate || s.period_start;
                const periodEnd = payload?.period?.endDate || s.period_end;
                const reportLabel = payload?.reportName || getReportTypeLabel(reportTypeId);
                const reportDescription = payload?.reportDescription || "";

                return (
                    <div
                        key={`snapshot-${s.snapshot_id}`}
                        className="snapshot-card"
                    >
                    
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                                <div>
                                    <p className="text-sm font-semibold text-primary">
                                        {reportLabel}
                                    </p>
                                    <p className="meta-text">
                                        ID: {s.snapshot_id}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => onDelete(s.snapshot_id)}
                                className="icon-button icon-button--danger"
                                title="Delete Snapshot"
                                aria-label="Delete snapshot"
                            >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>

                        <div className="flex items-center gap-2 meta-text mb-2">
                            <Calendar className="h-3 w-3" aria-hidden="true" />
                            Generated:{" "}
                            {new Date(s.generated_at).toLocaleString()}
                        </div>

                        <div className="meta-text mb-3">
                            Period:{" "}
                            {periodStart
                                ? `${formatDate(periodStart)} → ${formatDate(
                                      periodEnd,
                                  )}`
                                : "All Time"}
                        </div>

                        {reportDescription && (
                            <p className="meta-text mb-3">
                                {reportDescription}
                            </p>
                        )}

                        {metricAnalysis?.headline && (
                            <div className="callout callout--info mb-3">
                                <p>{metricAnalysis.headline}</p>
                            </div>
                        )}

                        <div className="snapshot-list">
                            {Array.isArray(snapshotRows) ? (
                                <div className="space-y-2">
                                    {snapshotRows.length === 0 && (
                                        <p className="meta-text">
                                            No rows returned for this report range.
                                        </p>
                                    )}

                                    {snapshotRows.map((item, index) => {
                                        const metric = getSnapshotMetric(item, reportTypeId);

                                        return (
                                            <div
                                                key={index}
                                                className="snapshot-item"
                                            >
                                            <div>
                                                <p className="snapshot-item-title">
                                                    {getEntryHeading(item, reportTypeId)}
                                                </p>

                                                {item.complaint_id && (
                                                    <p className="meta-text">
                                                        Complaint ID:{" "}
                                                        {item.complaint_id}
                                                    </p>
                                                )}

                                                {reportTypeId !== 4 && item.complainant_name && (
                                                    <p className="meta-text">
                                                        Complainant: {item.complainant_name}
                                                    </p>
                                                )}

                                                {reportTypeId === 4 && item.user_name && (
                                                    <p className="meta-text">
                                                        Resolved by: {item.user_name}
                                                    </p>
                                                )}

                                                {reportTypeId === 3 && item.declined_reports !== undefined && (
                                                    <p className="meta-text">
                                                        Declined reports: {item.declined_reports}
                                                    </p>
                                                )}

                                                {reportTypeId === 3 && item.latest_declined_at && (
                                                    <p className="meta-text mt-1">
                                                        Latest decline: {new Date(item.latest_declined_at).toLocaleString()}
                                                    </p>
                                                )}

                                                {reportTypeId === 4 && item.avg_resolution_hours !== undefined && (
                                                    <p className="meta-text">
                                                        Avg speed: {Number(item.avg_resolution_hours).toFixed(2)} hrs
                                                    </p>
                                                )}

                                                {item.reporter_name && (
                                                    <p className="meta-text">
                                                        Reporter:{" "}
                                                        {item.reporter_name}
                                                    </p>
                                                )}

                                                {reportTypeId === 3 && !item.decline_message && (
                                                    <p className="meta-text mt-1 italic">
                                                        No decline reason recorded.
                                                    </p>
                                                )}
                                            </div>

                                            {metric && (
                                                <div
                                                    className={`status-pill ${getMetricClass(metric.color)}`}
                                                >
                                                    {metric.value} {metric.label}
                                                </div>
                                            )}

                                            {item.decline_message !==
                                                undefined && (
                                                <div className="callout callout--danger mt-2 w-full">
                                                    <p className="font-bold mb-1">
                                                        DECLINE REASON:
                                                    </p>
                                                    {item.decline_message}
                                                    {item.organization_name && (
                                                        <p className="mt-1 italic opacity-80">
                                                            -{" "}
                                                            {
                                                                item.organization_name
                                                            }
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <pre className="whitespace-pre-wrap break-words">
                                    {JSON.stringify(s.snapshot_data, null, 2)}
                                </pre>
                            )}
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => downloadSnapshot(s)}
                                className="button-subtle"
                            >
                                <Download className="h-3 w-3" aria-hidden="true" />
                                JSON
                            </button>
                            <button
                                type="button"
                                onClick={() => downloadPDFSnapshot(s)}
                                className="button-subtle button-subtle--info"
                            >
                                <Download className="h-3 w-3" aria-hidden="true" />
                                PDF
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

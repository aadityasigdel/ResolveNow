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
            <div className="text-center text-gray-400 py-12">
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
        if (color === "green") {
            return "bg-green-600/20 text-green-400";
        }

        if (color === "red") {
            return "bg-red-600/20 text-red-400";
        }

        return "bg-blue-600/20 text-blue-400";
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
                        className="bg-[#1B1C4A]/40 rounded-xl border border-white/10 p-4"
                    >
                    
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <Icon className="h-4 w-4" />
                                <div>
                                    <p className="text-sm font-semibold">
                                        {reportLabel}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        ID: {s.snapshot_id}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => onDelete(s.snapshot_id)}
                                className="p-1.5 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors group"
                                title="Delete Snapshot"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                            <Calendar className="h-3 w-3" />
                            Generated:{" "}
                            {new Date(s.generated_at).toLocaleString()}
                        </div>

                        <div className="text-xs text-gray-400 mb-3">
                            Period:{" "}
                            {periodStart
                                ? `${formatDate(periodStart)} → ${formatDate(
                                      periodEnd,
                                  )}`
                                : "All Time"}
                        </div>

                        {reportDescription && (
                            <p className="text-xs text-gray-400 mb-3">
                                {reportDescription}
                            </p>
                        )}

                        {metricAnalysis?.headline && (
                            <div className="mb-3 p-2 rounded-md bg-blue-500/10 border border-blue-400/20">
                                <p className="text-[11px] text-blue-200">
                                    {metricAnalysis.headline}
                                </p>
                            </div>
                        )}

                        <div className="bg-white/5 rounded-lg p-3 text-xs text-gray-300 mb-4 max-h-52 overflow-y-auto">
                            {Array.isArray(snapshotRows) ? (
                                <div className="space-y-2">
                                    {snapshotRows.length === 0 && (
                                        <p className="text-gray-400 text-xs">
                                            No rows returned for this report range.
                                        </p>
                                    )}

                                    {snapshotRows.map((item, index) => {
                                        const metric = getSnapshotMetric(item, reportTypeId);

                                        return (
                                            <div
                                                key={index}
                                                className="bg-white/5 rounded-md p-2 flex justify-between items-start"
                                            >
                                            <div>
                                                <p className="font-semibold text-white text-sm">
                                                    {getEntryHeading(item, reportTypeId)}
                                                </p>

                                                {item.complaint_id && (
                                                    <p className="text-gray-400 text-xs">
                                                        Complaint ID:{" "}
                                                        {item.complaint_id}
                                                    </p>
                                                )}

                                                {reportTypeId !== 4 && item.complainant_name && (
                                                    <p className="text-gray-400 text-xs">
                                                        Complainant: {item.complainant_name}
                                                    </p>
                                                )}

                                                {reportTypeId === 4 && item.user_name && (
                                                    <p className="text-gray-400 text-xs">
                                                        Resolved by: {item.user_name}
                                                    </p>
                                                )}

                                                {reportTypeId === 3 && item.declined_reports !== undefined && (
                                                    <p className="text-gray-400 text-xs">
                                                        Declined reports: {item.declined_reports}
                                                    </p>
                                                )}

                                                {reportTypeId === 3 && item.latest_declined_at && (
                                                    <p className="text-gray-500 text-[10px] mt-1">
                                                        Latest decline: {new Date(item.latest_declined_at).toLocaleString()}
                                                    </p>
                                                )}

                                                {reportTypeId === 4 && item.avg_resolution_hours !== undefined && (
                                                    <p className="text-gray-400 text-xs">
                                                        Avg speed: {Number(item.avg_resolution_hours).toFixed(2)} hrs
                                                    </p>
                                                )}

                                                {item.reporter_name && (
                                                    <p className="text-gray-400 text-xs">
                                                        Reporter:{" "}
                                                        {item.reporter_name}
                                                    </p>
                                                )}

                                                {reportTypeId === 3 && !item.decline_message && (
                                                    <p className="text-gray-500 text-[10px] mt-1 italic">
                                                        No decline reason recorded.
                                                    </p>
                                                )}
                                            </div>

                                            {metric && (
                                                <div
                                                    className={`${getMetricClass(metric.color)} text-xs px-2 py-1 rounded-md`}
                                                >
                                                    {metric.value} {metric.label}
                                                </div>
                                            )}

                                            {item.decline_message !==
                                                undefined && (
                                                <div className="mt-2 p-2 bg-red-600/10 border border-red-500/20 rounded-md text-[10px] text-red-300">
                                                    <p className="font-bold mb-1">
                                                        DECLINE REASON:
                                                    </p>
                                                    {item.decline_message}
                                                    {item.organization_name && (
                                                        <p className="mt-1 text-gray-500 italic">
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
                                onClick={() => downloadSnapshot(s)}
                                className="flex-1 bg-white/5 hover:bg-white/10 rounded-lg text-xs py-2 flex items-center justify-center gap-2 transition"
                            >
                                <Download className="h-3 w-3" />
                                JSON
                            </button>
                            <button
                                onClick={() => downloadPDFSnapshot(s)}
                                className="flex-1 bg-blue-500/20 hover:bg-blue-500/30 rounded-lg text-xs py-2 flex items-center justify-center gap-2 transition text-blue-400"
                            >
                                <Download className="h-3 w-3" />
                                PDF
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

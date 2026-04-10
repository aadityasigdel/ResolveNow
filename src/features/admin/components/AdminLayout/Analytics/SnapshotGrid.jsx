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

    return (
        <div className="grid md:grid-cols-3 gap-4">
            {snapshots.map((s) => {
                const Icon = reportTypes[s.report_type_id]?.icon || FileText;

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
                                        {reportTypes[s.report_type_id]?.name}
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
                            {s.period_start
                                ? `${formatDate(s.period_start)} → ${formatDate(
                                      s.period_end,
                                  )}`
                                : "All Time"}
                        </div>

                        <div className="bg-white/5 rounded-lg p-3 text-xs text-gray-300 mb-4 max-h-52 overflow-y-auto">
                            {Array.isArray(s.snapshot_data) ? (
                                <div className="space-y-2">
                                    {s.snapshot_data.map((item, index) => (
                                        <div
                                            key={index}
                                            className="bg-white/5 rounded-md p-2 flex justify-between items-start"
                                        >
                                            <div>
                                                {(item.title ||
                                                    item.complaint_title) && (
                                                    <p className="font-semibold text-white text-sm">
                                                        {item.title ||
                                                            item.complaint_title}
                                                    </p>
                                                )}

                                                {item.complaint_id && (
                                                    <p className="text-gray-400 text-xs">
                                                        Complaint ID:{" "}
                                                        {item.complaint_id}
                                                    </p>
                                                )}

                                                {item.user_name && (
                                                    <p className="text-gray-400 text-xs">
                                                        User: {item.user_name}
                                                    </p>
                                                )}

                                                {item.reporter_name && (
                                                    <p className="text-gray-400 text-xs">
                                                        Reporter:{" "}
                                                        {item.reporter_name}
                                                    </p>
                                                )}
                                            </div>

                                            {item.total_votes !== undefined && (
                                                <div className="bg-blue-600/20 text-blue-400 text-xs px-2 py-1 rounded-md">
                                                    {item.total_votes} votes
                                                </div>
                                            )}

                                            {item.resolve_hours !==
                                                undefined && (
                                                <div className="bg-green-600/20 text-green-400 text-xs px-2 py-1 rounded-md">
                                                    {Math.round(
                                                        item.resolve_hours,
                                                    )}{" "}
                                                    hrs
                                                </div>
                                            )}

                                            {item.solved_count !==
                                                undefined && (
                                                <div className="bg-green-600/20 text-green-400 text-xs px-2 py-1 rounded-md">
                                                    {item.solved_count} solved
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
                                    ))}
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

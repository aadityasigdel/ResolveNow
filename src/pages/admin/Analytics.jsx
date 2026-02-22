import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
    FileText,
    Download,
    Calendar,
    Clock,
    TrendingUp,
    ThumbsDown,
    CheckCircle,
    RefreshCw,
    Eye,
} from "lucide-react";
import Sidebar from "../../components/UI/Sidebar";
import SIDEBAR_MENU from "../../components/Data/AdminMenu";

export default function Analytics() {
    const token = useSelector((state) => state.auth.token);
     const [activeMenu, setActiveMenu] = useState("Analytics");
    const [snapshots, setSnapshots] = useState([]);
    const [selectedReport, setSelectedReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [timeframe, setTimeframe] = useState("all");
    const [reportType, setReportType] = useState(1);

    const reportTypes = {
        1: { name: "Most Voted Complaints", icon: TrendingUp },
        2: { name: "Fastest Resolved Complaints", icon: Clock },
        3: { name: "Most Declined Complaints", icon: ThumbsDown },
        4: { name: "Top Complaints Resolvers", icon: CheckCircle },
    };

    const timeframeOptions = [
        { value: "all", label: "All Time" },
        { value: "weekly", label: "Last 7 Days" },
        { value: "monthly", label: "Last Month" },
        { value: "yearly", label: "Last Year" },
    ];

    const fetchSnapshots = async () => {
        setLoading(true);
        try {
            const res = await fetch(
                "http://localhost:3000/api/admin/reports/snapshots",
                { headers: { Authorization: `Bearer ${token}` } },
            );
            const data = await res.json();
            setSnapshots(data.snapshots || []);
        } catch (err) {
            console.error(err);
        }
        setLoading(false);
    };

    const generateReport = async () => {
        setGenerating(true);
        try {
            const res = await fetch(
                "http://localhost:3000/api/admin/reports/generate",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        reportTypeId: reportType,
                        timeframe,
                    }),
                },
            );

            if (res.ok) {
                fetchSnapshots();
                alert("Report generated successfully!");
            } else {
                alert("Failed to generate report");
            }
        } catch (err) {
            console.error(err);
        }
        setGenerating(false);
    };

    const downloadSnapshot = (snapshot) => {
        const blob = new Blob(
            [JSON.stringify(snapshot.snapshot_data, null, 2)],
            { type: "application/json" },
        );
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `report_${snapshot.snapshot_id}.json`;
        a.click();

        URL.revokeObjectURL(url);
    };

    useEffect(() => {
        fetchSnapshots();
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white flex">
                <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Admin Panel"
            />

            <main className="flex-1 p-10 overflow-y-auto">
                <div className="max-w-7xl mx-auto w-full">
                    {/* Header */}
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                            <FileText className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">
                                Report Generator
                            </h1>
                            <p className="text-sm text-gray-400">
                                Generate and manage report snapshots
                            </p>
                        </div>
                    </div>

                    {/* Generate Form */}
                    <div className="bg-[#1B1C4A]/40 backdrop-blur-sm rounded-xl border border-white/10 p-6 mb-8">
                        <h2 className="text-lg font-semibold mb-4">
                            Generate New Report
                        </h2>

                        <div className="grid md:grid-cols-3 gap-4">
                            <select
                                value={reportType}
                                onChange={(e) =>
                                    setReportType(Number(e.target.value))
                                }
                                className="w-full bg-[#1B1C4A] border border-white/10 rounded-lg px-4 py-2.5 text-white"
                            >
                                {Object.entries(reportTypes).map(([id, r]) => (
                                    <option
                                        key={id}
                                        value={id}
                                        className="bg-[#1B1C4A] text-white"
                                    >
                                        {r.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={timeframe}
                                onChange={(e) => setTimeframe(e.target.value)}
                                className="bg-[#1B1C4A] border border-white/10 rounded-lg px-4 py-2.5 text-white"
                            >
                                {timeframeOptions.map((t) => (
                                    <option
                                        key={t.value}
                                        value={t.value}
                                        className="bg-[#1B1C4A] text-white"
                                    >
                                        {t.label}
                                    </option>
                                ))}
                            </select>

                            <button
                                onClick={generateReport}
                                disabled={generating}
                                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2.5 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {generating ? (
                                    <RefreshCw className="h-4 w-4 animate-spin" />
                                ) : (
                                    <FileText className="h-4 w-4" />
                                )}
                                {generating
                                    ? "Generating..."
                                    : "Generate Report"}
                            </button>
                        </div>
                    </div>

                    {/* Snapshots */}
                    <div>
                        <div className="flex justify-between mb-4">
                            <h2 className="text-lg font-semibold">
                                Previous Snapshots
                            </h2>
                            <button
                                onClick={fetchSnapshots}
                                className="text-gray-400 hover:text-white flex items-center gap-1"
                            >
                                <RefreshCw className="h-4 w-4" />
                                Refresh
                            </button>
                        </div>

                        {loading ? (
                            <div className="text-center py-12 text-gray-400">
                                Loading...
                            </div>
                        ) : snapshots.length ? (
                            <div className="grid md:grid-cols-3 gap-4">
                                {snapshots.map((s) => {
                                    const Icon =
                                        reportTypes[s.report_type_id]?.icon ||
                                        FileText;

                                    return (
                                        <div
                                            key={s.snapshot_id}
                                            className="bg-[#1B1C4A]/40 backdrop-blur-sm rounded-xl border border-white/10 p-4"
                                        >
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className="p-2 bg-blue-500/20 rounded-lg">
                                                    <Icon className="h-4 w-4 text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-sm">
                                                        {
                                                            reportTypes[
                                                                s.report_type_id
                                                            ]?.name
                                                        }
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        ID: {s.snapshot_id}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
                                                <Calendar className="h-3 w-3" />
                                                {new Date(
                                                    s.generated_at,
                                                ).toLocaleString()}
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() =>
                                                        setSelectedReport(s)
                                                    }
                                                    className="flex-1 bg-white/5 hover:bg-white/10 rounded-lg text-xs py-1.5 flex items-center justify-center gap-1"
                                                >
                                                    <Eye className="h-3 w-3" />
                                                    View
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        downloadSnapshot(s)
                                                    }
                                                    className="flex-1 bg-white/5 hover:bg-white/10 rounded-lg text-xs py-1.5 flex items-center justify-center gap-1"
                                                >
                                                    <Download className="h-3 w-3" />
                                                    Download
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="bg-[#1B1C4A]/40 rounded-xl border border-white/10 p-12 text-center text-gray-400">
                                No Snapshots Yet
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Modal */}
            {selectedReport && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
                    <div className="bg-[#1B1C4A] rounded-xl border border-white/10 w-full max-w-3xl max-h-[80vh] overflow-auto p-6">
                        <div className="flex justify-between mb-4">
                            <h3 className="text-white font-semibold">
                                {
                                    reportTypes[selectedReport.report_type_id]
                                        ?.name
                                }
                            </h3>
                            <button
                                onClick={() => setSelectedReport(null)}
                                className="text-gray-400"
                            >
                                ✕
                            </button>
                        </div>

                        <pre className="text-sm text-gray-300 whitespace-pre-wrap">
                            {JSON.stringify(
                                selectedReport.snapshot_data,
                                null,
                                2,
                            )}
                        </pre>
                    </div>
                </div>
            )}
        </div>
    );
}

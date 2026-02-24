import { FileText, RefreshCw } from "lucide-react";
import { useState } from "react";

export default function ReportGeneratorCard({
    reportType,
    setReportType,
    generateReport,
    generating,
    error,
    reportTypes, // 👈 add this
}) {
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [localError, setLocalError] = useState("");

    const handleGenerate = () => {
        setLocalError("");

        if (!startDate || !endDate) {
            setLocalError("Please select start and end dates");
            return;
        }

        if (new Date(endDate) < new Date(startDate)) {
            setLocalError("End date must be after start date");
            return;
        }

        generateReport({
            startDate,
            endDate,
        });
    };

    return (
        <div className="bg-[#1B1C4A]/40 backdrop-blur-sm rounded-xl border border-white/10 p-6 mb-8">
            <div className="grid md:grid-cols-4 gap-4">

                {/* Report Type */}
                <select
                    value={reportType}
                    onChange={(e) => setReportType(Number(e.target.value))}
                    className="bg-[#1B1C4A] border border-white/10 rounded-lg px-4 py-2.5 text-white"
                >
                    {Object.entries(reportTypes).map(([id, r]) => (
                        <option key={id} value={id}>
                            {r.name}
                        </option>
                    ))}
                </select>

                {/* Start Date */}
                <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="bg-[#1B1C4A] border border-white/10 rounded-lg px-4 py-2.5 text-white"
                />

                {/* End Date */}
                <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-[#1B1C4A] border border-white/10 rounded-lg px-4 py-2.5 text-white"
                />

                <button
                    onClick={handleGenerate}
                    disabled={generating}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2.5 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {generating ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                        <FileText className="h-4 w-4" />
                    )}
                    {generating ? "Generating..." : "Generate Report"}
                </button>
            </div>

            {(localError || error) && (
                <p className="text-red-400 mt-3">{localError || error}</p>
            )}
        </div>
    );
}
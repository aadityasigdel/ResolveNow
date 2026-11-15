import { FileText, RefreshCw } from "lucide-react";
import { useId, useState } from "react";
import Button from "../../../../../shared/ui/Button";

export default function ReportGeneratorCard({
    reportType,
    setReportType,
    generateReport,
    generating,
    error,
    reportTypes,
}) {
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [localError, setLocalError] = useState("");
    const uid = useId();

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

        generateReport({ startDate, endDate });
    };

    const message = localError || error;

    return (
        <section className="panel panel-body mb-8">
            <div className="grid md:grid-cols-4 gap-4">
                <div>
                    <label htmlFor={`${uid}-type`} className="sr-only">
                        Report type
                    </label>
                    <select
                        id={`${uid}-type`}
                        value={reportType}
                        onChange={(e) => setReportType(Number(e.target.value))}
                        className="form-control"
                    >
                        {Object.entries(reportTypes).map(([id, r]) => (
                            <option key={id} value={id}>
                                {r.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor={`${uid}-start`} className="sr-only">
                        Start date
                    </label>
                    <input
                        id={`${uid}-start`}
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="form-control"
                    />
                </div>

                <div>
                    <label htmlFor={`${uid}-end`} className="sr-only">
                        End date
                    </label>
                    <input
                        id={`${uid}-end`}
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="form-control"
                    />
                </div>

                <Button onClick={handleGenerate} disabled={generating} className="gap-2">
                    {generating ? (
                        <RefreshCw className="h-4 w-4 motion-safe:animate-spin" aria-hidden="true" />
                    ) : (
                        <FileText className="h-4 w-4" aria-hidden="true" />
                    )}
                    {generating ? "Generating..." : "Generate Report"}
                </Button>
            </div>

            {message && (
                <p className="form-error" role="alert">
                    {message}
                </p>
            )}
        </section>
    );
}

import { FiCheckCircle, FiCircle } from "react-icons/fi";

const STATUS_ORDER = ["Submitted", "Noticed", "In Progress", "Resolved"];

const STATUS_ALIAS = {
    Posted: "Submitted",
    Pending: "Submitted",
    Reported: "Submitted",
    Noticed: "Noticed",
    "In Progress": "In Progress",
    Resolved: "Resolved",
    Declined: "Noticed",
};

function formatDate(value) {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleString();
}

export default function ComplaintTimeline({ complaint, statusOverride = null }) {
    const currentRaw = statusOverride || complaint?.status || "Submitted";
    const normalizedStatus = STATUS_ALIAS[currentRaw] || "Submitted";
    const activeIndex = STATUS_ORDER.indexOf(normalizedStatus);

    const timelineEvents = {
        Submitted: formatDate(complaint?.submission_date),
        Noticed: formatDate(
            complaint?.noticed_at || complaint?.updated_at,
        ),
        "In Progress": formatDate(complaint?.in_progress_at),
        Resolved: formatDate(complaint?.resolved_at),
    };

    return (
        <div className="bg-[#1B1C4A]/60 rounded-2xl border border-white/10 p-6">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4">
                Complaint Timeline
            </h2>

            <div className="space-y-4">
                {STATUS_ORDER.map((step, index) => {
                    const isDone = index <= activeIndex;
                    const isLast = index === STATUS_ORDER.length - 1;

                    return (
                        <div key={step} className="relative flex items-start gap-3">
                            <div className="relative flex flex-col items-center">
                                <span
                                    className={`z-10 mt-0.5 ${
                                        isDone ? "text-emerald-400" : "text-gray-600"
                                    }`}
                                >
                                    {isDone ? <FiCheckCircle /> : <FiCircle />}
                                </span>
                                {!isLast && (
                                    <span
                                        className={`mt-1 h-6 w-px ${
                                            index < activeIndex
                                                ? "bg-emerald-500/70"
                                                : "bg-gray-700"
                                        }`}
                                    />
                                )}
                            </div>

                            <div>
                                <p
                                    className={`text-sm font-medium ${
                                        isDone ? "text-white" : "text-gray-400"
                                    }`}
                                >
                                    {step}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {timelineEvents[step] || "Awaiting update"}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

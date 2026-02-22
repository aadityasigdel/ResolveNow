import React from "react";

export default function ComplaintRow({
    complaint,
    onStatusChange,
    disabled,
    onComplaintClick,
}) {
    const { complaint_id, title, category, priority, status, submission_date } =
        complaint;

    // Priority color styling
    const priorityColor =
        priority === "High"
            ? "text-red-400"
            : priority === "Medium"
              ? "text-yellow-400"
              : "text-green-400";

    // Status badge styling
    const statusColor =
        status === "Resolved"
            ? "bg-green-600"
            : status === "In Progress"
              ? "bg-yellow-600"
              : status === "Rejected"
                ? "bg-red-600"
                : "bg-blue-600";

    return (
        <tr
            onClick={() => onComplaintClick(complaint_id)}
            className="hover:bg-gray-800 transition cursor-pointer"
        >
            <td className="p-4">{complaint_id}</td>

            <td className="p-4 font-medium">{title}</td>

            <td className="p-4 text-gray-300">{category || "-"}</td>

            <td className={`p-4 font-semibold ${priorityColor}`}>
                {priority || "Low"}
            </td>

            <td className="p-4">
                <span
                    className={`px-3 py-1 rounded-full text-xs text-white ${statusColor}`}
                >
                    {status}
                </span>
            </td>

            <td className="p-4 text-gray-400">
                {submission_date
                    ? new Date(submission_date).toLocaleDateString()
                    : "-"}
            </td>

            <td className="p-4">
                <select
                    value={status}
                    disabled={disabled}
                    onChange={(e) =>
                        onStatusChange(complaint_id, e.target.value)
                    }
                    className="bg-gray-700 text-white px-3 py-1 rounded border border-gray-600 focus:outline-none"
                >
                    <option value="Posted">Posted</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                </select>
            </td>
        </tr>
    );
}

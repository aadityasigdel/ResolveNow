import React from "react";
import { useNavigate } from "react-router-dom";

export default function OrgComplaintTable({
    complaints = [],
    onMark,
    onDecline,
    onResolve,
    disabled,
}) {
    const validComplaints = Array.isArray(complaints)
        ? complaints.filter((c) => c && typeof c === "object")
        : [];

    if (validComplaints.length === 0) {
        return (
            <div className="text-center py-14 bg-gray-800 rounded-lg border border-gray-700">
                <p className="text-gray-400 text-lg">No complaints found.</p>
            </div>
        );
    }

    const nav = useNavigate();

    return (
        <div className="overflow-x-auto rounded-lg border border-gray-700 bg-[#1B1C4A]/80">
            <table className="w-full text-sm">
                <thead className="bg-gray-800 text-gray-300">
                    <tr>
                        <th className="p-6 text-left font-medium">ID</th>
                        <th className="p-6 text-left font-medium">Title</th>
                        <th className="p-6 text-left font-medium">Category</th>
                        <th className="p-6 text-left font-medium">Priority</th>
                        <th className="p-6 text-left font-medium">Status</th>
                        <th className="p-6 text-left font-medium">Submitted</th>
                        <th className="p-6 text-left font-medium">Actions</th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-700">
                    {validComplaints.map((c, idx) => (
                        <tr
                            key={
                                c.complaint_id
                                    ? `complaint-${c.complaint_id}-${idx}`
                                    : `complaint-idx-${idx}`
                            }
                            onClick={() =>
                                nav(`/org/complaint/${c.complaint_id}`)
                            }
                            className="hover:bg-gray-800 transition"
                        >
                            <td className="p-6">{c.complaint_id}</td>
                            <td className="p-6">{c.title}</td>
                            <td className="p-6">{c.category || "N/A"}</td>
                            <td className="p-6">
                                <span
                                    className={`px-3 py-1.5 rounded text-xs ${
                                        c.priority === "High"
                                            ? "bg-red-600"
                                            : c.priority === "Medium"
                                              ? "bg-yellow-600"
                                              : "bg-green-600"
                                    }`}
                                >
                                    {c.priority || "Normal"}
                                </span>
                            </td>
                            <td className="p-6">
                                <span
                                    className={`px-3 py-1.5 rounded text-xs ${
                                        c.status === "Noticed"
                                            ? "bg-blue-600"
                                            : c.status === "Declined"
                                              ? "bg-red-600"
                                              : "bg-gray-600"
                                    }`}
                                >
                                    {c.status}
                                </span>
                            </td>
                            <td className="p-6">
                                {new Date(
                                    c.submission_date,
                                ).toLocaleDateString()}
                            </td>
                            <td className="p-6">
                                {c.status === "Noticed" ? (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onResolve(c.complaint_id);
                                        }}
                                        disabled={disabled === c.complaint_id}
                                        className="px-4 py-2 text-xs rounded-md bg-green-600 hover:bg-green-500 cursor-pointer transition-colors"
                                    >
                                        {disabled === c.complaint_id
                                            ? "Processing..."
                                            : "Resolve"}
                                    </button>
                                ) : !["Resolved", "Declined"].includes(c.status) ? (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onMark(c.complaint_id, c.user_id);
                                            }}
                                            disabled={disabled === c.complaint_id}
                                            className="px-4 py-2 text-xs rounded-md bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9] hover:opacity-90 cursor-pointer transition-all"
                                        >
                                            {disabled === c.complaint_id
                                                ? "Processing..."
                                                : "MarkAsNoticed"}
                                        </button>

                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDecline(
                                                    c.complaint_id,
                                                    c.user_id,
                                                );
                                            }}
                                            disabled={disabled === c.complaint_id}
                                            className="px-4 py-2 text-xs rounded-md bg-red-600 hover:bg-red-500 cursor-pointer transition-colors"
                                        >
                                            {disabled === c.complaint_id
                                                ? "Processing..."
                                                : "Decline"}
                                        </button>
                                    </div>
                                ) : (
                                    <span className="text-gray-500">-</span>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

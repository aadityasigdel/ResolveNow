import React from "react";
import ComplaintRow from "./ComplaintRow";

export default function ComplaintTable({
    complaints,
    onStatusChange,
    disabled,
    onComplaintClick,
}) {
    // Ensure complaints is an array and filter out invalid values
    const validComplaints = Array.isArray(complaints)
        ? complaints.filter(
            (complaint) => complaint != null && typeof complaint === "object",
        )
        : [];

    if (validComplaints.length === 0) {
        return (
            <div className="text-center py-12 bg-gray-800 rounded-lg border border-gray-700">
                <p className="text-gray-400 text-lg">No complaints found.</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-lg border border-gray-700 bg-[#1B1C4A]/80">
            <table className="w-full text-sm">
                <thead className="bg-gray-800 text-gray-300 ">
                    <tr>
                        <th className="p-4 text-left font-medium">ID</th>
                        <th className="p-4 text-left font-medium">Title</th>
                        <th className="p-4 text-left font-medium">Category</th>
                        <th className="p-4 text-left font-medium">Priority</th>
                        <th className="p-4 text-left font-medium">Status</th>
                        <th className="p-4 text-left font-medium">Submitted</th>
                        <th className="p-4 text-left font-medium">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                    {validComplaints.map((complaint, index) => (
                        <ComplaintRow
                            key={complaint?.complaint_id ? `complaint-${complaint.complaint_id}` : `complaint-idx-${index}`}
                            complaint={complaint}
                            onStatusChange={onStatusChange}
                            onComplaintClick={onComplaintClick}
                            disabled={disabled}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );
}

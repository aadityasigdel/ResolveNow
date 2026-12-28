import ComplaintRow from "./ComplaintRow";

const COLUMNS = ["ID", "Title", "Category", "Priority", "Status", "Submitted"];

export default function ComplaintTable({ complaints, onComplaintClick }) {
    const validComplaints = Array.isArray(complaints)
        ? complaints.filter((complaint) => complaint != null && typeof complaint === "object")
        : [];

    if (validComplaints.length === 0) {
        return (
            <div className="panel empty-state">
                <p className="text-lg">No complaints found.</p>
            </div>
        );
    }

    return (
        <div className="panel overflow-x-auto">
            <table className="data-table data-table--interactive">
                <thead>
                    <tr>
                        {COLUMNS.map((column) => (
                            <th key={column} scope="col">
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {validComplaints.map((complaint, index) => (
                        <ComplaintRow
                            key={
                                complaint?.complaint_id
                                    ? `complaint-${complaint.complaint_id}`
                                    : `complaint-idx-${index}`
                            }
                            complaint={complaint}
                            onComplaintClick={onComplaintClick}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );
}

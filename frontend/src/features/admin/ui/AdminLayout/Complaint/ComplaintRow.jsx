const PRIORITY_CLASS = {
    High: "text-priority-high",
    Medium: "text-priority-medium",
};

const STATUS_CLASS = {
    Resolved: "status-pill--success",
    "In Progress": "status-pill--warning",
    Rejected: "status-pill--danger",
};

export default function ComplaintRow({ complaint, onComplaintClick }) {
    const { complaint_id, title, category, priority, status, submission_date } = complaint;

    const open = () => onComplaintClick(complaint_id);

    const handleKeyDown = (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            open();
        }
    };

    return (
        <tr onClick={open} onKeyDown={handleKeyDown} tabIndex={0}>
            <td>{complaint_id}</td>
            <td className="font-medium">{title}</td>
            <td className="text-secondary">{category || "-"}</td>
            <td className={PRIORITY_CLASS[priority] || "text-priority-low"}>{priority || "Low"}</td>
            <td>
                <span className={`status-pill ${STATUS_CLASS[status] || "status-pill--info"}`}>{status}</span>
            </td>
            <td className="text-muted">
                {submission_date ? new Date(submission_date).toLocaleDateString() : "-"}
            </td>
        </tr>
    );
}

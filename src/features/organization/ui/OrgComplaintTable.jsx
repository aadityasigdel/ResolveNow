import { useNavigate } from "react-router-dom";
import Button from "../../../shared/ui/Button";

const COLUMNS = ["ID", "Title", "Category", "Priority", "Status", "Submitted", "Actions"];

const PRIORITY_PILL = {
    High: "status-pill--danger",
    Medium: "status-pill--warning",
};

const STATUS_PILL = {
    Noticed: "status-pill--info",
    Declined: "status-pill--danger",
    Resolved: "status-pill--success",
};

export default function OrgComplaintTable({ complaints = [], onMark, onDecline, disabled }) {
    const navigate = useNavigate();

    const validComplaints = Array.isArray(complaints) ? complaints.filter((c) => c && typeof c === "object") : [];

    if (validComplaints.length === 0) {
        return (
            <div className="empty-state">
                <p className="text-lg">No complaints found.</p>
            </div>
        );
    }

    const canAct = (status) => status !== "Noticed" && !["Resolved", "Declined"].includes(status);

    return (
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
                {validComplaints.map((c, idx) => {
                    const open = () => navigate(`/org/complaint/${c.complaint_id}`);
                    const busy = disabled === c.complaint_id;

                    return (
                        <tr
                            key={c.complaint_id ? `complaint-${c.complaint_id}-${idx}` : `complaint-idx-${idx}`}
                            onClick={open}
                            onKeyDown={(e) => {
                                if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                                    e.preventDefault();
                                    open();
                                }
                            }}
                            tabIndex={0}
                        >
                            <td>{c.complaint_id}</td>
                            <td>{c.title}</td>
                            <td>{c.category || "N/A"}</td>
                            <td>
                                <span className={`status-pill ${PRIORITY_PILL[c.priority] || "status-pill--success"}`}>
                                    {c.priority || "Normal"}
                                </span>
                            </td>
                            <td>
                                <span className={`status-pill ${STATUS_PILL[c.status] || "status-pill--neutral"}`}>
                                    {c.status}
                                </span>
                            </td>
                            <td>{new Date(c.submission_date).toLocaleDateString()}</td>
                            <td>
                                {canAct(c.status) ? (
                                    <div className="flex gap-2">
                                        <Button
                                            size="sm"
                                            disabled={busy}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onMark(c.complaint_id, c.user_id);
                                            }}
                                        >
                                            {busy ? "Processing..." : "Mark as Noticed"}
                                        </Button>

                                        <Button
                                            size="sm"
                                            variant="danger"
                                            disabled={busy}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDecline(c.complaint_id, c.user_id);
                                            }}
                                        >
                                            {busy ? "Processing..." : "Decline"}
                                        </Button>
                                    </div>
                                ) : (
                                    <span className="text-muted">-</span>
                                )}
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

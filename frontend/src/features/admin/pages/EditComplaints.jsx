import { useEffect, useId, useState } from "react";
import { toast } from "react-hot-toast";
import { IoMdArrowRoundBack } from "react-icons/io";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import useFetchData from "../../../hooks/FetchData";
import usePutData from "../../../hooks/PutData";
import Button from "../../../shared/ui/Button";

const PRIORITIES = ["Low", "Medium", "High"];
const STATUSES = ["Posted", "In Progress", "Resolved", "Rejected"];

const EMPTY_FORM = {
    title: "",
    description: "",
    category: "",
    priority: "",
    status: "",
};

export default function EditComplaint() {
    const { complaintId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);
    const uid = useId();

    const { fetchData, result } = useFetchData();
    const { putData, loading: saving, responseError } = usePutData();

    const [form, setForm] = useState(EMPTY_FORM);

    useEffect(() => {
        if (token && complaintId) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/admin/complaints/${complaintId}`, token);
        }
    }, [complaintId, token]);

    useEffect(() => {
        if (result?.complaint) {
            const c = result.complaint;
            setForm({
                title: c.title || "",
                description: c.description || "",
                category: c.category || "",
                priority: c.priority || "",
                status: c.status || "",
            });
        }
    }, [result]);

    useEffect(() => {
        if (responseError) toast.error(responseError);
    }, [responseError]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        await putData(`${import.meta.env.VITE_API_BASE_URL}/admin/complaints/${complaintId}`, form, token);

        toast.success("Complaint updated successfully!");
        navigate(`/admin/complaint/${complaintId}`);
    };

    return (
        <div data-theme="dark" className="app-shell">
            <div className="max-w-3xl mx-auto p-6">
                <header className="flex items-center gap-4 mb-6">
                    <button type="button" onClick={() => navigate(-1)} className="icon-button p-2" aria-label="Go back">
                        <IoMdArrowRoundBack aria-hidden="true" />
                    </button>
                    <h1 className="page-title">Edit Complaint</h1>
                </header>

                <form onSubmit={handleSubmit} className="panel panel-body space-y-4">
                    <div>
                        <label htmlFor={`${uid}-title`} className="form-label">
                            Title
                        </label>
                        <input
                            id={`${uid}-title`}
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            className="form-control"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor={`${uid}-description`} className="form-label">
                            Description
                        </label>
                        <textarea
                            id={`${uid}-description`}
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            className="form-control"
                            rows={4}
                        />
                    </div>

                    <div>
                        <label htmlFor={`${uid}-category`} className="form-label">
                            Category
                        </label>
                        <input
                            id={`${uid}-category`}
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            className="form-control"
                        />
                    </div>

                    <div>
                        <label htmlFor={`${uid}-priority`} className="form-label">
                            Priority
                        </label>
                        <select
                            id={`${uid}-priority`}
                            name="priority"
                            value={form.priority}
                            onChange={handleChange}
                            className="form-control"
                        >
                            {PRIORITIES.map((p) => (
                                <option key={p} value={p}>
                                    {p}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor={`${uid}-status`} className="form-label">
                            Status
                        </label>
                        <select
                            id={`${uid}-status`}
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            className="form-control"
                        >
                            {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {s}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex justify-end gap-3">
                        <Button variant="secondary" onClick={() => navigate(-1)}>
                            Cancel
                        </Button>
                        <Button type="submit" isLoading={saving}>
                            {saving ? "Saving..." : "Save Changes"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

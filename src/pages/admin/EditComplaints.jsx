import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import useFetchData from "../../hooks/FetchData";
import usePutData from "../../hooks/PutData";
import { toast } from "react-hot-toast";

export default function EditComplaint() {
    const { complaintId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result } = useFetchData();
    const { putData, loading: saving, responseError } = usePutData();

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        priority: "",
        status: "",
    });

    useEffect(() => {
        if (token && complaintId) {
            fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/admin/complaints/${complaintId}`,
                token,
            );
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

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        await putData(
            `${import.meta.env.VITE_API_BASE_URL}/admin/complaints/${complaintId}`,
            form,
            token,
        );

        toast.success("Complaint updated successfully!");
        navigate(`/admin/complaint/${complaintId}`);
    };

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <Navbar />

            <div className="max-w-3xl mx-auto p-6">
                <div className="flex items-center gap-4 mb-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-[#25267a]/40 rounded-lg"
                    >
                        ←
                    </button>
                    <h1 className="text-3xl font-bold">Edit Complaint</h1>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="bg-[#1B1C4A]/60 p-6 rounded-xl border border-white/10 space-y-4"
                >
                    <div>
                        <label className="block text-sm mb-1">Title</label>
                        <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            className="w-full p-3 bg-gray-800 rounded"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-1">
                            Description
                        </label>
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            className="w-full p-3 bg-gray-800 rounded"
                            rows="4"
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-1">Category</label>
                        <input
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            className="w-full p-3 bg-gray-800 rounded"
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-1">Priority</label>
                        <select
                            name="priority"
                            value={form.priority}
                            onChange={handleChange}
                            className="w-full p-3 bg-gray-800 rounded"
                        >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm mb-1">Status</label>
                        <select
                            name="status"
                            value={form.status}
                            onChange={handleChange}
                            className="w-full p-3 bg-gray-800 rounded"
                        >
                            <option value="Posted">Posted</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                    </div>

                    {/* Error handled by React Hot Toast */}

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="px-4 py-2 bg-gray-700 rounded"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="px-4 py-2 bg-blue-600 rounded"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

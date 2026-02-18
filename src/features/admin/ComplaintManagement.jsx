import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import Navbar from "../../components/Layout/Navbar";
import useFetchData from "../../hooks/FetchData";

// Modular Components
const StatusBadge = ({ status }) => (
    <span
        className={`px-2 py-1 rounded text-sm ${
            status === "open"
                ? "bg-yellow-500/20 text-yellow-400"
                : "bg-green-500/20 text-green-400"
        }`}
    >
        {status}
    </span>
);

const ActionButtons = ({ role, status, complaintId, navigate }) => (
    <div className="space-x-2">
        <button
            onClick={() => navigate(`/admin/${role}/complaints/${complaintId}`)}
            className="px-3 py-1 bg-blue-600/30 hover:bg-blue-600/50 rounded"
        >
            View
        </button>

        {role === "admin" && status === "open" && (
            <button
                onClick={() =>
                    navigate(`/admin/${role}/complaints/${complaintId}/resolve`)
                }
                className="px-3 py-1 bg-green-600/30 hover:bg-green-600/50 rounded"
            >
                Resolve
            </button>
        )}
    </div>
);

const ComplaintRow = ({ complaint, role, navigate }) => (
    <tr className="border-t border-white/10 hover:bg-white/5">
        <td className="p-4">{complaint.id}</td>
        <td className="p-4">{complaint.user_name}</td>
        <td className="p-4">{complaint.subject}</td>
        <td className="p-4">
            <StatusBadge status={complaint.status} />
        </td>
        <td className="p-4">
            <ActionButtons
                role={role}
                status={complaint.status}
                complaintId={complaint.id}
                navigate={navigate}
            />
        </td>
    </tr>
);

export default function ComplaintManagement() {
    const { role } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (token && role) {
            fetchData(`http://localhost:3000/admin/${role}/complaints`, token);
        }
    }, [role, token]);

    const complaints = result?.complaints || result?.data || [];

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <Navbar />

            <div className="max-w-6xl mx-auto p-6">
                <div className="flex items-center gap-4 mb-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-[#25267a]/40 rounded-lg"
                    >
                        ←
                    </button>
                    <h1 className="text-3xl font-bold">Complaint Management</h1>
                </div>

                {loading && (
                    <p className="text-gray-400 text-center">
                        Loading complaints...
                    </p>
                )}

                {responseError && (
                    <p className="text-red-400 text-center">{responseError}</p>
                )}

                {!loading && complaints.length === 0 && (
                    <p className="text-gray-400 text-center">
                        No complaints found.
                    </p>
                )}

                {complaints.length > 0 && (
                    <div className="overflow-x-auto bg-[#1B1C4A]/60 rounded-xl border border-white/10">
                        <table className="w-full text-left">
                            <thead className="bg-[#1B1C4A]">
                                <tr>
                                    <th className="p-4">ID</th>
                                    <th className="p-4">User</th>
                                    <th className="p-4">Subject</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {complaints.map((c) => (
                                    <ComplaintRow
                                        key={c.id}
                                        complaint={c}
                                        role={role}
                                        navigate={navigate}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

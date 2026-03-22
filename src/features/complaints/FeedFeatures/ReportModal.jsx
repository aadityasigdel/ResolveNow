import axios from "axios";
import { useEffect, useState } from "react";
import useFetchData from "../../../hooks/FetchData";

export default function ReportModal({ isOpen, onClose, complaintId }) {
    const [selectedOrg, setSelectedOrg] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const { fetchData, result, responseError, loading: resloading } = useFetchData();
    const organizations = result?.data || result || [];


    useEffect(() => {
        if (isOpen) {
            const token = localStorage.getItem("token");
            // The original line was fetchData("http://localhost:3000/api/organizations", token);
            // The instruction implies a change to axios.get and a different endpoint.
            // I will apply the base URL change and the new endpoint as specified in the Code Edit,
            // but keep the fetchData call as it's part of the component's logic.
            // However, the provided Code Edit snippet for useEffect is syntactically incorrect:
            // const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/api/user/organizations`);, token);
            // It seems to be trying to replace fetchData with a direct axios call, which would break the hook.
            // Given the instruction "Replace all instances of `http://localhost:3000` with `import.meta.env.VITE_API_BASE_URL`"
            // and "Make sure to incorporate the change in a way so that the resulting file is syntactically correct",
            // I will apply the base URL replacement to the existing fetchData call.
            // The Code Edit also suggests changing the endpoint from `/api/organizations` to `/api/user/organizations`.
            // I will apply this endpoint change as well, as it's part of the provided Code Edit.
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/api/user/organizations`, token);
        }
    }, [isOpen, fetchData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedOrg) {
            setError("Please select an organization");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            const token = localStorage.getItem("token");
            // The Code Edit snippet for handleSubmit introduces an extra '{' which is a syntax error.
            // I will correct this while applying the base URL replacement and adding 'const response ='.
            const response = await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/report`,
                {
                    complaintId,
                    organizationId: selectedOrg,
                },
                { headers: { Authorization: `Bearer ${token}` } },
            );
            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                onClose();
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.error || "Report failed");
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="relative bg-[#1B1C4A] w-full max-w-md rounded-2xl shadow-2xl border border-white/10 p-6 animate-in zoom-in duration-200">
                <h3 className="text-xl font-bold text-white mb-4">
                    Report Complaint
                </h3>

                {success ? (
                    <div className="text-center py-6">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-green-500 text-3xl">✓</span>
                        </div>
                        <p className="text-green-400 font-semibold">
                            Reported successfully!
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2">
                                Select Organization responsible for this area
                            </label>
                            {resloading ? (
                                <div className="h-10 bg-white/5 animate-pulse rounded-lg" />
                            ) : (
                                <select
                                    value={selectedOrg}
                                    onChange={(e) =>
                                        setSelectedOrg(e.target.value)
                                    }
                                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                                >
                                    <option value="" className="bg-[#1B1C4A]">
                                        Select Organization
                                    </option>
                                    {organizations.map((org) => (
                                        <option
                                            key={org.user_id || org.id}
                                            value={org.user_id || org.id}
                                            className="bg-[#1B1C4A]"
                                        >
                                            {org.name}
                                        </option>
                                    ))}
                                </select>
                            )}
                        </div>

                        {error && (
                            <p className="text-red-400 text-sm">{error}</p>
                        )}

                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 px-4 py-2.5 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting || loading}
                                className="flex-1 px-4 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-500 disabled:opacity-50 transition-colors"
                            >
                                {submitting ? "Reporting..." : "Submit Report"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

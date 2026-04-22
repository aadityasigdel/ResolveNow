import { useEffect, useState } from "react";
import { FaCheckCircle } from "react-icons/fa";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";

export default function ReportModal({ isOpen, onClose, complaintId }) {
    const token = useSelector((state) => state.auth.token);
    const { postData, responseError: postError } = usePostData();
    const { fetchData, result, responseError, loading: resloading } = useFetchData();
    
    const [selectedOrg, setSelectedOrg] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    
    const organizations = result?.data || result || [];


    useEffect(() => {
        if (isOpen) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/api/user/org/all`, token);
        }
    }, [isOpen]);

    useEffect(() => {
        if (postError) {
            setError(postError);
        }
    }, [postError]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedOrg) {
            setError("Please select an organization");
            return;
        }

        try {
            setSubmitting(true);
            setError("");
            const res = await postData(
                `${import.meta.env.VITE_API_BASE_URL}/api/complaint/report`,
                {
                    complaintId,
                    organizationId: selectedOrg,
                },
                token
            );
            
            if (res) {
                setSuccess(true);
                setTimeout(() => {
                    setSuccess(false);
                    onClose();
                }, 2000);
            } else {
                setError("Unable to submit report right now. Please try again.");
            }
        } catch (err) {
            setError(err.message || "Unable to submit report right now. Please try again.");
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
                            <FaCheckCircle className="text-green-500 text-3xl" />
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
                                disabled={submitting || resloading}
                                className="flex-1 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9] text-white font-semibold hover:shadow-sm shadow-white disabled:opacity-50 transition-colors"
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

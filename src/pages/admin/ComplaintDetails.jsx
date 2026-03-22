import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import Navbar from "../../components/layout/Navbar";
import useFetchData from "../../hooks/FetchData";
import { toast } from "react-hot-toast";

export default function ComplaintDetails() {
    const { complaintId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (token && complaintId) {
            fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/admin/complaints/${complaintId}`,
                token,
            );
        }
    }, [complaintId, token]);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    const complaint = result?.complaint;

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <div className="max-w-4xl mx-auto p-6">
                <div className="flex items-center gap-4 mb-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-[#25267a]/40 rounded-lg"
                    >
                        ←
                    </button>
                    <h1 className="text-3xl font-bold">Complaint Details</h1>
                </div>

                {loading && (
                    <p className="text-gray-400 text-center">
                        Loading complaint...
                    </p>
                )}

                {/* Error handled by React Hot Toast */}

                {complaint && (
                    <div className="bg-[#1B1C4A]/60 p-6 rounded-xl border border-white/10 space-y-8">
                        {/* Title Section */}
                        <div>
                            <h2 className="text-2xl font-bold">
                                {complaint.title}
                            </h2>
                            <p className="text-gray-400 text-sm mt-1">
                                Complaint ID: {complaint.complaint_id}
                            </p>
                        </div>

                        {/* Status + Meta */}
                        <div className="flex flex-wrap gap-6 text-sm">
                            <span>Status: {complaint.status}</span>
                            <span>Priority: {complaint.priority}</span>
                            <span>Category: {complaint.category || "-"}</span>
                        </div>

                        {/* Description */}
                        <div>
                            <p className="mb-2 font-semibold">Description</p>
                            <div className="bg-gray-900 p-4 rounded text-gray-300">
                                {complaint.description}
                            </div>
                        </div>

                        {/* Location Info (if exists) */}
                        {complaint.address && (
                            <div>
                                <p className="mb-2 font-semibold">Location</p>
                                <div className="bg-gray-900 p-4 rounded text-gray-300">
                                    {complaint.address}
                                </div>
                            </div>
                        )}

                        {/* Evidence Image */}

                        {/* Posted By Section */}
                        <div className="bg-gray-900 p-4 rounded space-y-2">
                            <h3 className="font-semibold text-lg">Posted By</h3>
                            <p>Name: {complaint.user_name}</p>
                            <p>Email: {complaint.user_email}</p>
                            <p>Contact: {complaint.contact_number || "-"}</p>
                        </div>

                        {/* Organization Section */}
                        <div className="bg-gray-900 p-4 rounded space-y-2">
                            <h3 className="font-semibold text-lg">
                                Organization
                            </h3>
                            <p>Type: {complaint.org_type || "-"}</p>
                            <p>
                                Description: {complaint.org_description || "-"}
                            </p>
                        </div>

                        {/* Submission Date */}
                        <div className="text-gray-400 text-sm">
                            Submitted:{" "}
                            {complaint.submission_date
                                ? new Date(
                                      complaint.submission_date,
                                  ).toLocaleString()
                                : "-"}
                        </div>
                        <button
                            onClick={() =>
                                navigate(
                                    `/admin/complaints/edit/${complaintId}`,
                                )
                            }
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition"
                        >
                            Edit
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

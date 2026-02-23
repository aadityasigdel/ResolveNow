import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Sidebar from "../../components/UI/Sidebar";
import usePutData from "../../hooks/PutData.js";
import SIDEBAR_MENU from "../../components/Data/AdminMenu";
import ComplaintTable from "../../components/AdminLayout/Complaint/ComplaintTable.jsx";
import { useNavigate } from "react-router-dom";

export default function ComplaintManagement() {
    const token = useSelector((state) => state.auth.token);

    const [complaints, setComplaints] = useState([]);
    const [activeMenu, setActiveMenu] = useState("Complaints");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const { putData, loading: putLoading, responseError } = usePutData();
    const navigate = useNavigate();

    const handleComplaintClick = (complaintId) => {
        navigate(`/admin/complaint/${complaintId}`);
    };

    const fetchComplaints = useCallback(
        async (page = 1) => {
            setLoading(true);
            setError(null);

            try {
                const res = await fetch(
                    `http://localhost:3000/admin/complaints?page=${page}&limit=8`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                    },
                );

                if (!res.ok)
                    throw new Error(`HTTP error! status: ${res.status}`);

                const data = await res.json();

                if (data.success) {
                    setComplaints(data.complaints || data.data);
                    const pagination = data.pagination || {};
                    setCurrentPage(pagination.currentPage || 1);
                    setTotalPages(pagination.totalPages || 1);
                    setTotalItems(pagination.totalItems || 0);
                } else {
                    setError(data.message || "Failed to fetch complaints");
                }
            } catch (err) {
                console.error(err);
                setError(err.message || "Server error");
            } finally {
                setLoading(false);
            }
        },
        [token],
    );

    useEffect(() => {
        fetchComplaints(1);
    }, [fetchComplaints]);

    // Example: Update complaint status
    const handleStatusChange = async (complaintId, status) => {
        try {
            await putData(
                `http://localhost:3000/admin/complaints/${complaintId}/status`,
                { status },
                token,
            );
            fetchComplaints(currentPage);
        } catch (err) {
            console.error("Failed to update status:", err);
        }
    };

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            fetchComplaints(page);
        }
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a]  text-white">
            {/* Sidebar */}
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Admin Panel"
            />

            {/* Main Content */}
            <main className="flex-1 p-6 overflow-y-auto">
                <h1 className="text-3xl font-bold mb-6">
                    Complaint Management
                </h1>

                {/* Loading */}
                {loading && complaints.length === 0 && (
                    <p className="text-gray-400 text-center">
                        Loading complaints...
                    </p>
                )}

                {/* Error */}
                {error && (
                    <div className="text-center">
                        <p className="text-red-400">Error: {error}</p>
                        <button
                            onClick={() => fetchComplaints(currentPage)}
                            className="mt-4 px-4 py-2 bg-blue-600 rounded"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Table */}
                {!error && (
                    <ComplaintTable
                        complaints={complaints}
                        onStatusChange={handleStatusChange}
                        onComplaintClick={handleComplaintClick}
                        disabled={putLoading}
                    />
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-6 flex justify-between items-center">
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1 || loading}
                            className="px-4 py-2 bg-gray-800 rounded disabled:opacity-50"
                        >
                            Previous
                        </button>

                        <span className="text-gray-300">
                            Page {currentPage} of {totalPages} ({totalItems}{" "}
                            complaints)
                        </span>

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages || loading}
                            className="px-4 py-2 bg-gray-800 rounded disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}

                {responseError && (
                    <p className="text-red-400 mt-4">{responseError}</p>
                )}
            </main>
        </div>
    );
}

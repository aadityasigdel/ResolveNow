import {
    CheckCircle,
    Clock,
    FileText,
    ThumbsDown,
    TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import useDeleteData from "../../../hooks/DeleteData";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";
import Sidebar from "../../../shared/ui/Sidebar";

import ReportGeneratorCard from "../ui/AdminLayout/Analytics/ReportGeneratorCard";
import SnapshotGrid from "../ui/AdminLayout/Analytics/SnapshotGrid";
import SuccessToast from "../ui/AdminLayout/Analytics/SuccessToast";

export default function Analytics() {
    const token = useSelector((state) => state.auth.token);

    const [activeMenu, setActiveMenu] = useState("Analytics");
    const [snapshots, setSnapshots] = useState([]);
    const [selectedReport, setSelectedReport] = useState(null);
    const [reportType, setReportType] = useState(1);
    const [timeframe, setTimeframe] = useState("weekly");
    const [successMessage, setSuccessMessage] = useState("");
    const [deleteTargetId, setDeleteTargetId] = useState(null);

    const { postData, loading: generating, responseError } = usePostData();
    const { deleteData, loading: deleting, responseError: deleteError, result: deleteResult } = useDeleteData();
    const {
        fetchData,
        result,
        loading,
        responseError: fetchError,
    } = useFetchData();

    const reportTypes = {
        1: { name: "Most Voted Complaints", icon: TrendingUp },
        2: { name: "Fastest Resolved Complaints", icon: Clock },
        3: { name: "Most Declined Complaints", icon: ThumbsDown },
        4: { name: "Top Resolving Organizations", icon: CheckCircle },
    };

    const timeframeOptions = [
        { value: "weekly", label: "Last 7 Days" },
        { value: "monthly", label: "Last Month" },
        { value: "yearly", label: "Last Year" },
    ];

   
    useEffect(() => {
        fetchData(import.meta.env.VITE_API_BASE_URL + "/admin/reports/snapshots", token);
    }, [token]);

    useEffect(() => {
        if (result?.snapshots) {
            setSnapshots(result.snapshots);
        }
    }, [result]);

    
    const generateReport = async ({ startDate, endDate }) => {
        try {
            const generateResponse = await postData(
                `${import.meta.env.VITE_API_BASE_URL}/admin/reports/generate/${reportType}`,
                { startDate, endDate },
                token,
            );

            if (!generateResponse?.success) {
                return;
            }

            await fetchData(
                import.meta.env.VITE_API_BASE_URL + "/admin/reports/snapshots",
                token,
            );

            setSuccessMessage("Report generated successfully");
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (err) {
            console.error("Generate failed:", err);
        }
    };

    const downloadSnapshot = (snapshot) => {
        const blob = new Blob(
            [JSON.stringify(snapshot.snapshot_data, null, 2)],
            { type: "application/json" },
        );

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `report_${snapshot.snapshot_id}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const downloadPDFSnapshot = async (snapshot) => {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_API_BASE_URL}/admin/reports/snapshots/${snapshot.snapshot_id}/pdf`,
                {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                throw new Error('Failed to download PDF');
            }

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `report_${snapshot.snapshot_id}_${new Date().getTime()}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success("PDF downloaded successfully!");
        } catch (error) {
            console.error('PDF download error:', error);
            toast.error("Failed to download PDF");
        }
    };

    const deleteSnapshot = (id) => {
        setDeleteTargetId(id);
    };

    const confirmDeleteSnapshot = async () => {
        if (!deleteTargetId) return;

        await deleteData(
            `${import.meta.env.VITE_API_BASE_URL}/admin/reports/snapshots/${deleteTargetId}`,
            token,
        );
    };

    useEffect(() => {
        if (deleteResult?.success) {
            toast.success("Snapshot deleted successfully");
            setSnapshots((prev) => prev.filter((s) => Number(s.snapshot_id) !== Number(deleteTargetId)));
            fetchData(import.meta.env.VITE_API_BASE_URL + "/admin/reports/snapshots", token);
            setDeleteTargetId(null);
        } else if (deleteError) {
            toast.error(deleteError || "Failed to delete snapshot");
            setDeleteTargetId(null);
        }
    }, [deleteResult, deleteError, fetchData, token]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white flex">
            <Sidebar
                menuItems={SIDEBAR_MENU}
                activeMenu={activeMenu}
                onMenuClick={setActiveMenu}
                headerText="Admin Panel"
            />

            <main className="flex-1 p-10 overflow-y-auto relative">
                <div className="max-w-7xl mx-auto w-full">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
                            <FileText className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">
                                Report Generator
                            </h1>
                        </div>
                    </div>

                    <ReportGeneratorCard
                        reportType={reportType}
                        setReportType={setReportType}
                        timeframe={timeframe}
                        setTimeframe={setTimeframe}
                        reportTypes={reportTypes}
                        timeframeOptions={timeframeOptions}
                        generateReport={generateReport}
                        generating={generating}
                        error={responseError}
                    />

                    {loading && (
                        <div className="text-center text-gray-400 py-12">
                            Loading snapshots...
                        </div>
                    )}

                    {!loading && !fetchError && (
                        <SnapshotGrid
                            snapshots={snapshots}
                            reportTypes={reportTypes}
                            setSelectedReport={setSelectedReport}
                            downloadSnapshot={downloadSnapshot}
                            downloadPDFSnapshot={downloadPDFSnapshot}
                            onDelete={deleteSnapshot}
                        />
                    )}
                </div>

                <SuccessToast message={successMessage} />

                {deleteTargetId && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
                        <div className="w-full max-w-md mx-4 rounded-2xl border border-white/10 bg-[#111632] p-6 shadow-2xl">
                            <h2 className="text-lg font-semibold text-white">Delete Report Snapshot</h2>
                            <p className="text-sm text-white/70 mt-2">
                                Are you sure you want to delete this generated report? This action cannot be undone.
                            </p>

                            <div className="mt-6 flex items-center justify-end gap-3">
                                <button
                                    onClick={() => setDeleteTargetId(null)}
                                    className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDeleteSnapshot}
                                    className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white"
                                    disabled={deleting}
                                >
                                    {deleting ? "Deleting..." : "Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
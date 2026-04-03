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
import SIDEBAR_MENU from "../../constants/AdminMenu";
import Sidebar from "../../components/ui/Sidebar";
import useFetchData from "../../hooks/FetchData";
import usePostData from "../../hooks/PostData";

import ReportGeneratorCard from "../../features/admin/components/AdminLayout/Analytics/ReportGeneratorCard";
import SnapshotGrid from "../../features/admin/components/AdminLayout/Analytics/SnapshotGrid";
import SuccessToast from "../../features/admin/components/AdminLayout/Analytics/SuccessToast";

export default function Analytics() {
    const token = useSelector((state) => state.auth.token);

    const [activeMenu, setActiveMenu] = useState("Analytics");
    const [snapshots, setSnapshots] = useState([]);
    const [selectedReport, setSelectedReport] = useState(null);
    const [reportType, setReportType] = useState(1);
    const [timeframe, setTimeframe] = useState("weekly");
    const [successMessage, setSuccessMessage] = useState("");

    const { postData, loading: generating, responseError } = usePostData();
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
        4: { name: "Top Complaints Resolvers", icon: CheckCircle },
    };

    const timeframeOptions = [
        { value: "weekly", label: "Last 7 Days" },
        { value: "monthly", label: "Last Month" },
        { value: "yearly", label: "Last Year" },
    ];

    // fetch snapshots on mount
    useEffect(() => {
        fetchData(import.meta.env.VITE_API_BASE_URL + "/admin/reports/snapshots", token);
    }, [token]);

    useEffect(() => {
        if (result?.snapshots) {
            setSnapshots(result.snapshots);
        }
    }, [result]);

    // generate report with date range
    const generateReport = async ({ startDate, endDate }) => {
        try {
            await postData(
                `${import.meta.env.VITE_API_BASE_URL}/admin/reports/generate/${reportType}`,
                { startDate, endDate },
                token,
            );

            await fetchData(
                import.meta.env.VITE_API_BASE_URL + "/admin/reports/snapshots",
                token,
            );

            setSuccessMessage("Report generated successfully ✅");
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

    const deleteSnapshot = async (id) => {
        if (!window.confirm("Are you sure you want to delete this report snapshot?")) {
            return;
        }

        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_BASE_URL}/admin/reports/snapshots/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = await res.json();

            if (data.success) {
                toast.success("Snapshot deleted successfully");
                setSnapshots((prev) => prev.filter((s) => s.snapshot_id !== id));
            } else {
                toast.error(data.message || "Failed to delete snapshot");
            }
        } catch (err) {
            console.error("Delete snapshot error:", err);
            toast.error("Server error while deleting snapshot");
        }
    };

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
                            onDelete={deleteSnapshot}
                        />
                    )}
                </div>

                <SuccessToast message={successMessage} />
            </main>
        </div>
    );
}
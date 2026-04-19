import { useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { useSelector } from "react-redux";
import SIDEBAR_MENU from "../../../constants/AdminMenu";
import useFetchData from "../../../hooks/DynamicFetchData";
import usePatchData from "../../../hooks/PatchData";
import Sidebar from "../../../shared/ui/Sidebar";

const STATUS_OPTIONS = ["open", "reviewing", "dismissed", "confirmed", "all"];

export default function ComplaintModeration() {
    const token = useSelector((state) => state.auth.token);

    const [statusFilter, setStatusFilter] = useState("open");
    const [page, setPage] = useState(1);
    const [flags, setFlags] = useState([]);
    const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0, itemsPerPage: 10 });

    const [selectedFlagId, setSelectedFlagId] = useState(null);
    const [selectedFlag, setSelectedFlag] = useState(null);
    const [resolutionNote, setResolutionNote] = useState("");

    const { fetchData, loading, responseError } = useFetchData();
    const { fetchData: fetchFlagDetail, loading: detailLoading } = useFetchData();
    const { patchData, loading: deciding, responseError: patchError } = usePatchData();

    const queueUrl = useMemo(() => {
        const params = new URLSearchParams({
            page: String(page),
            limit: "10",
            status: statusFilter,
        });

        return `${import.meta.env.VITE_API_BASE_URL}/admin/flags?${params.toString()}`;
    }, [page, statusFilter]);

    const loadFlags = async () => {
        const res = await fetchData({ url: queueUrl, token });
        if (!res) return;

        setFlags(res.flags || []);
        setPagination(res.pagination || pagination);
    };

    const loadFlagDetail = async (flagId) => {
        setSelectedFlagId(flagId);
        const res = await fetchFlagDetail({
            url: `${import.meta.env.VITE_API_BASE_URL}/admin/flags/${flagId}`,
            token,
        });

        if (res?.success && res.flag) {
            setSelectedFlag(res.flag);
        } else {
            setSelectedFlag(null);
        }
    };

    useEffect(() => {
        loadFlags();
    }, [queueUrl]);

    useEffect(() => {
        if (responseError) toast.error(responseError);
    }, [responseError]);

    useEffect(() => {
        if (patchError) toast.error(patchError);
    }, [patchError]);

    const handleDecision = async (decision) => {
        if (!selectedFlagId) return;

        await patchData(
            `${import.meta.env.VITE_API_BASE_URL}/admin/flags/${selectedFlagId}/decision`,
            {
                decision,
                resolutionNote,
            },
            token,
        );

        toast.success("Moderation action applied");
        setResolutionNote("");
        await loadFlagDetail(selectedFlagId);
        await loadFlags();
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
            <Sidebar menuItems={SIDEBAR_MENU} headerText="Admin Panel" />

            <main className="flex-1 p-6 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold mb-2">Complaint Moderation</h1>
                    <p className="text-gray-400 mb-6">Review flagged complaints and apply moderation decisions.</p>

                    <div className="flex flex-wrap items-center gap-3 mb-5">
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                            className="px-4 py-2 rounded-lg bg-[#1a2036] border border-white/10 text-white min-w-[160px]"
                        >
                            {STATUS_OPTIONS.map((s) => (
                                <option key={s} value={s} className="bg-[#1B1C4A]">
                                    {s === "all" ? "All statuses" : s}
                                </option>
                            ))}
                        </select>

                        <p className="text-sm text-gray-400">
                            {pagination.totalItems || 0} flags found
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                        <section className="lg:col-span-3 bg-[#0f142e] rounded-xl border border-white/10 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-white/5 text-left">
                                        <tr>
                                            <th className="px-4 py-3">Complaint</th>
                                            <th className="px-4 py-3">Reason</th>
                                            <th className="px-4 py-3">Severity</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {flags.map((flag) => (
                                            <tr key={flag.flag_id} className="border-t border-white/5">
                                                <td className="px-4 py-3 max-w-[230px] truncate">{flag.complaint_title || `Complaint #${flag.complaint_id}`}</td>
                                                <td className="px-4 py-3">{flag.reason_code}</td>
                                                <td className="px-4 py-3">{flag.severity_score}</td>
                                                <td className="px-4 py-3 capitalize">{flag.status}</td>
                                                <td className="px-4 py-3">
                                                    <button
                                                        onClick={() => loadFlagDetail(flag.flag_id)}
                                                        className="px-3 py-1.5 rounded-md bg-indigo-600/30 border border-indigo-500/40 hover:bg-indigo-600/50"
                                                    >
                                                        Review
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {!loading && flags.length === 0 && (
                                <p className="px-4 py-6 text-center text-gray-400">No flags in this queue.</p>
                            )}
                        </section>

                        <section className="lg:col-span-2 bg-[#0f142e] rounded-xl border border-white/10 p-4">
                            <h2 className="text-lg font-semibold mb-4">Flag Details</h2>

                            {!selectedFlag && !detailLoading && (
                                <p className="text-gray-400 text-sm">Select a flag to review details and take action.</p>
                            )}

                            {detailLoading && <p className="text-gray-400 text-sm">Loading details...</p>}

                            {selectedFlag && (
                                <div className="space-y-3 text-sm">
                                    <p><span className="text-gray-400">Flag ID:</span> #{selectedFlag.flag_id}</p>
                                    <p><span className="text-gray-400">Complaint:</span> {selectedFlag.complaint_title}</p>
                                    <p><span className="text-gray-400">Reporter:</span> {selectedFlag.flagged_by_name}</p>
                                    <p><span className="text-gray-400">Owner:</span> {selectedFlag.owner_name}</p>
                                    <p><span className="text-gray-400">Reason:</span> {selectedFlag.reason_code}</p>
                                    <p><span className="text-gray-400">Note:</span> {selectedFlag.reason_text || "-"}</p>
                                    <p><span className="text-gray-400">Complaint Status:</span> <span className="capitalize">{selectedFlag.moderation_status}</span></p>

                                    <textarea
                                        value={resolutionNote}
                                        onChange={(e) => setResolutionNote(e.target.value)}
                                        placeholder="Resolution note (optional)"
                                        className="w-full h-24 mt-2 resize-none bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-gray-500"
                                    />

                                    <div className="grid grid-cols-2 gap-2 pt-2">
                                        <button
                                            onClick={() => handleDecision("dismiss")}
                                            disabled={deciding}
                                            className="px-3 py-2 rounded-md bg-gray-700/70 hover:bg-gray-600/70 disabled:opacity-50"
                                        >
                                            Dismiss
                                        </button>
                                        <button
                                            onClick={() => handleDecision("warning_only")}
                                            disabled={deciding}
                                            className="px-3 py-2 rounded-md bg-yellow-600/40 hover:bg-yellow-600/60 disabled:opacity-50"
                                        >
                                            Warning
                                        </button>
                                        <button
                                            onClick={() => handleDecision("confirm_hide")}
                                            disabled={deciding}
                                            className="px-3 py-2 rounded-md bg-rose-700/40 hover:bg-rose-700/60 disabled:opacity-50"
                                        >
                                            Hide
                                        </button>
                                        <button
                                            onClick={() => handleDecision("confirm_remove")}
                                            disabled={deciding}
                                            className="px-3 py-2 rounded-md bg-red-700/60 hover:bg-red-700/80 disabled:opacity-50"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            )}
                        </section>
                    </div>

                    {pagination.totalPages > 1 && (
                        <div className="mt-6 flex items-center gap-2">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page <= 1}
                                className="px-3 py-2 rounded-md bg-white/10 disabled:opacity-40"
                            >
                                Previous
                            </button>
                            <span className="text-sm text-gray-400">Page {pagination.currentPage || page} of {pagination.totalPages || 1}</span>
                            <button
                                onClick={() => setPage((p) => Math.min((pagination.totalPages || 1), p + 1))}
                                disabled={page >= (pagination.totalPages || 1)}
                                className="px-3 py-2 rounded-md bg-white/10 disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

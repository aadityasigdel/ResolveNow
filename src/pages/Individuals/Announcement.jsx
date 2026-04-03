import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/layout/Navbar";
import { FaBullhorn, FaCalendarAlt, FaSpinner, FaChartBar } from "react-icons/fa";
import axios from "axios";

export default function Announcement() {
    const token = useSelector((state) => state.auth.token);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const response = await axios.get(import.meta.env.VITE_API_BASE_URL + "/api/user/reports", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (response.data.success) {
                    setReports(response.data.snapshots);
                } else {
                    setError("Failed to fetch announcements");
                }
            } catch (err) {
                setError(err.message || "Something went wrong");
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchReports();
        }
    }, [token]);

    const getReportTitle = (typeId) => {
        switch (typeId) {
            case 1: return "Most Voted Complaints";
            case 2: return "Fastest Resolved Complaints";
            case 3: return "Most Declined Complaints";
            case 4: return "Top Resolving Users";
            default: return "Official Report";
        }
    };

    const renderReportData = (report) => {
        const data = report.snapshot_data;
        if (!data || data.length === 0) return <p className="text-gray-400 p-4">No data available for this period.</p>;

        return (
            <div className="overflow-x-auto mt-4 rounded-lg bg-[#1a2036]">
                <table className="w-full text-left text-sm text-gray-300">
                    <thead className="bg-[#2d3748] text-gray-100">
                        <tr>
                            <th className="px-4 py-3">Rank</th>
                            {(report.report_type_id === 1 || report.report_type_id === 2 || report.report_type_id === 3) && (
                                <th className="px-4 py-3">Complaint</th>
                            )}
                            {report.report_type_id === 1 && (
                                <th className="px-4 py-3 text-right">Votes</th>
                            )}
                            {report.report_type_id === 2 && (
                                <th className="px-4 py-3 text-right">Time Taken</th>
                            )}
                            {report.report_type_id === 3 && (
                                <>
                                    <th className="px-4 py-3">Reporter</th>
                                    <th className="px-4 py-3">Decline Info</th>
                                </>
                            )}
                            {report.report_type_id === 4 && (
                                <>
                                    <th className="px-4 py-3">Resolver</th>
                                    <th className="px-4 py-3 text-right">Solved Count</th>
                                </>
                            )}
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((item, idx) => (
                            <tr key={idx} className="border-b border-[#2d3748] hover:bg-[#252d43] transition">
                                <td className="px-4 py-3 font-semibold text-white">{idx + 1}</td>
                                {report.report_type_id === 1 && (
                                    <>
                                        <td className="px-4 py-3 truncate max-w-[200px]">{item.title}</td>
                                        <td className="px-4 py-3 text-right text-purple-400 font-bold">{item.total_votes}</td>
                                    </>
                                )}
                                {report.report_type_id === 2 && (
                                    <>
                                        <td className="px-4 py-3 truncate max-w-[200px]">{item.title}</td>
                                        <td className="px-4 py-3 text-right text-green-400 font-bold">{Math.round(item.resolve_hours)} hrs</td>
                                    </>
                                )}
                                {report.report_type_id === 3 && (
                                    <>
                                        <td className="px-4 py-3 truncate max-w-[200px]">{item.complaint_title || item.title}</td>
                                        <td className="px-4 py-3">
                                            <span className="text-gray-100 block">{item.reporter_name}</span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="text-[11px] text-red-300 bg-red-900/20 p-2 rounded border border-red-500/20">
                                                <p className="font-bold">{item.decline_message}</p>
                                                {item.organization_name && <p className="mt-1 opacity-60 italic">- {item.organization_name}</p>}
                                            </div>
                                        </td>
                                    </>
                                )}
                                {report.report_type_id === 4 && (
                                    <>
                                        <td className="px-4 py-3">{item.user_name}</td>
                                        <td className="px-4 py-3 text-right text-blue-400 font-bold">{item.solved_count}</td>
                                    </>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0b132b] via-[#0f172a] to-[#020617] text-white">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            <main className="px-4 py-8 max-w-5xl mx-auto">
                <div className="mb-10 text-center">
                    <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500 flex items-center justify-center gap-3">
                        <FaBullhorn className="text-purple-500" />
                        Official Announcements
                    </h1>
                    <p className="text-gray-400 mt-3 text-lg">
                        Latest reports and insights generated by the administration
                    </p>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                        <FaSpinner className="animate-spin text-4xl mb-4 text-purple-500" />
                        <p>Loading announcements...</p>
                    </div>
                ) : error ? (
                    <div className="bg-red-900/30 border border-red-700/50 rounded-xl p-6 text-center text-red-400">
                        <p>{error}</p>
                    </div>
                ) : reports.length === 0 ? (
                    <div className="bg-[#14184B]/50 border border-[#2d3748] rounded-xl p-12 text-center text-gray-400">
                        <FaChartBar className="text-5xl mx-auto mb-4 text-gray-500 opacity-50" />
                        <p className="text-xl">No announcements available yet.</p>
                        <p className="text-sm mt-2">Reports generated by admins will appear here.</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {reports.map((report) => (
                            <div
                                key={report.snapshot_id}
                                className="bg-[#14184B]/40 border border-[#2d3748] rounded-2xl overflow-hidden shadow-xl backdrop-blur-sm transition-transform hover:-translate-y-1 duration-300"
                            >
                                <div className="p-6 border-b border-[#2d3748] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#111636]/50">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-gradient-to-br from-purple-500 to-blue-600 p-3 rounded-xl shadow-lg">
                                            <FaChartBar className="text-xl text-white" />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-gray-100 mt-1">
                                                {getReportTitle(report.report_type_id)}
                                            </h2>
                                            {report.period_start && report.period_end ? (
                                                <p className="text-sm text-purple-300 flex items-center gap-1 mt-1">
                                                    Period: {new Date(report.period_start).toLocaleDateString()} - {new Date(report.period_end).toLocaleDateString()}
                                                </p>
                                            ) : null}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-gray-400 bg-[#0b132b] px-4 py-2 rounded-full border border-[#2d3748]">
                                        <FaCalendarAlt className="text-blue-400" />
                                        Generated: {new Date(report.generated_at).toLocaleString()}
                                    </div>
                                </div>
                                <div className="p-6">
                                    {renderReportData(report)}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}

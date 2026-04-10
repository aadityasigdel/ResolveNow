import { useEffect, useRef, useState } from "react";
import { FaBuilding, FaCheck, FaCheckCircle, FaComments } from "react-icons/fa";
import { IoIosWarning } from "react-icons/io";
import { IoStar, IoStarOutline } from "react-icons/io5";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";

export default function Review({ complaintId, onReviewSuccess, onLoadReviewCount }) {
    const token = useSelector((state) => state.auth.token);
    const API = import.meta.env.VITE_API_BASE_URL + "";
    const formRef = useRef(null);

    const { fetchData, result, loading, responseError } = useFetchData();
    const {
        postData,
        loading: posting,
        responseError: postError,
    } = usePostData();

    const LIMIT = 5;

    const [page, setPage] = useState(1);
    const [reviews, setReviews] = useState([]);
    const [hasMore, setHasMore] = useState(true);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [report, setReport] = useState(null);

    useEffect(() => {
        if (!complaintId) return;
        setReviews([]);
        setPage(1);
        setHasMore(true);
        setReport(null);
    }, [complaintId]);

    useEffect(() => {
        if (!complaintId || !hasMore) return;

        fetchData(
            `${API}/api/review/${complaintId}?page=${page}&limit=${LIMIT}`,
            token,
        );
    }, [complaintId, page]);

    useEffect(() => {
        if (!result?.success) return;

        if (result.report) setReport(result.report);
        if (!Array.isArray(result.data)) return;

        setReviews((prev) => {
            if (page === 1) {
                return result.data;
            }

            const newData = result.data.filter(
                (r) => !prev.some((p) => p.feedback_id === r.feedback_id),
            );

            return [...prev, ...newData];
        });

        if (result.data.length < LIMIT) setHasMore(false);
        
        // Always call callback with actual review count
        if (onLoadReviewCount && page === 1) {
            const totalCount = result.total ?? result.count ?? result.data.length;
            onLoadReviewCount(complaintId, totalCount);
        }
    }, [result, page, complaintId, onLoadReviewCount]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;

        const tempId = `temp-${Date.now()}`;

        const tempReview = {
            feedback_id: tempId,
            name: "You",
            avatar: "/default-avatar.png",
            comment,
            rating,
            created_at: new Date().toISOString(),
            isTemp: true,
        };

        setReviews((prev) => [tempReview, ...prev]);
        setComment("");
        setRating(5);

        const response = await postData(
            `${API}/api/review/${complaintId}`,
            { rating, comment },
            token,
        );

        if (response?.success && response?.data) {
            setReviews((prev) =>
                prev.map((r) =>
                    r.feedback_id === tempId
                        ? {
                              ...response.data,
                              name: response.data.name || "You",
                              avatar: response.data.avatar || "/default-avatar.png",
                          }
                        : r,
                ),
            );

            if (onReviewSuccess) {
                onReviewSuccess(complaintId);
            }

            // Refresh first page so UI reflects latest reviewer avatar/name and canonical ordering immediately.
            setHasMore(true);
            setPage(1);
            fetchData(
                `${API}/api/review/${complaintId}?page=1&limit=${LIMIT}`,
                token,
            );
            return;
        }

        setReviews((prev) => prev.filter((r) => r.feedback_id !== tempId));
    };

    const handleLoadMore = () => setPage((p) => p + 1);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 text-lg font-bold">
                    Community Reviews
                </h3>
                <span className="bg-[#2A2B6B] text-white text-sm px-3 py-1 rounded-full">
                    {reviews.length}{" "}
                    {reviews.length === 1 ? "Review" : "Reviews"}
                </span>
            </div>

            {report && (
                <div className="bg-gradient-to-br from-[#1B1C4A] to-[#252a6b] p-6 rounded-2xl shadow-xl border border-white/10 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <span className="p-2 bg-blue-500/20 rounded-lg">
                                <FaBuilding />
                            </span>
                            <div>
                                <h4 className="text-white font-bold">
                                    {report.organization_name}
                                </h4>
                                <p className="text-xs text-gray-400">
                                    Official Resolution Response
                                </p>
                            </div>
                        </div>

                        <span
                            className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
                                report.report_status === "Declined"
                                    ? "bg-red-500/10 text-red-400 border border-red-500/20"
                                    : report.report_status === "Resolved" ||
                                        report.img_proof
                                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                      : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            }`}
                        >
                            {report.img_proof
                                ? "Resolved"
                                : report.report_status}
                        </span>
                    </div>

                    {report.report_status === "Declined" ? (
                        <div className="bg-red-950/30 border border-red-500/20 p-4 rounded-xl">
                            <p className="text-red-300 text-sm italic leading-relaxed">
                                <span className="font-bold text-red-400 not-italic block mb-1">
                                    Decline Message:
                                </span>
                                "
                                {report.decline_message ||
                                    "No reason provided."}
                                "
                            </p>
                        </div>
                    ) : report.img_proof ? (
                        <div className="space-y-4">
                            <div className="relative rounded-xl overflow-hidden border border-white/5 bg-slate-900 group">
                                <img
                                    src={`data:image/png;base64,${report.img_proof}`}
                                    className="w-full h-auto max-h-[300px] object-cover transition-transform duration-700 group-hover:scale-105"
                                    alt="Resolution proof"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                                    <p className="text-white text-xs font-medium">
                                        Submitted by {report.organization_name}
                                    </p>
                                </div>
                            </div>
                            <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl">
                                <p className="text-emerald-300 text-sm font-medium flex items-center gap-2">
                                    <FaCheckCircle /> This complaint has been officially
                                    resolved with visual proof.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl">
                            <p className="text-blue-300 text-sm font-medium italic">
                                <FaCheck /> This complaint is currently being
                                looked into by the organization.
                            </p>
                        </div>
                    )}
                </div>
            )}

            {(responseError || postError) && (
                <div className="bg-red-900/20 border-l-4 border-red-500 text-red-400 p-4 rounded-lg flex gap-3">
                    <span>
                        <IoIosWarning />
                    </span>
                    <p className="text-sm flex-1">
                        {responseError || postError}
                    </p>
                </div>
            )}

            <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="bg-gradient-to-br from-[#1B1C4A] to-[#25267a] p-6 rounded-2xl shadow-xl border border-[#2A2B6B]"
            >
                <label className="block text-gray-300 text-sm font-medium mb-2">
                    Your Rating
                </label>
                <div className="flex items-center gap-2 mb-4">
                    {[5, 4, 3, 2, 1].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            disabled={posting}
                            className={`p-2 rounded-lg transition-all ${
                                rating >= star
                                    ? "text-yellow-400 scale-110"
                                    : "text-gray-500 hover:text-gray-400"
                            }`}
                        >
                            {rating >= star ? <IoStar /> : <IoStarOutline />}
                        </button>
                    ))}
                    <span className="ml-2 text-white font-medium">
                        {rating}.0
                    </span>
                </div>

                <div className="relative">
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={3}
                        maxLength={500}
                        placeholder="Share your experience..."
                        disabled={posting}
                        className="w-full bg-[#2A2B6B] text-white p-4 rounded-xl border border-[#3A3B7B] focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none"
                    />
                    <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                        {comment.length}/500
                    </div>
                </div>

                <div className="flex justify-end mt-4">
                    <button
                        type="submit"
                        disabled={posting || !comment.trim()}
                        className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 transition-all"
                    >
                        {posting ? "Posting..." : "Post Review"}
                    </button>
                </div>
            </form>

            {reviews.length === 0 && !loading && (
                <div className="text-center py-12 text-gray-400">
                    <div className="text-6xl mb-4 flex justify-center">
                        <FaComments />
                    </div>
                    No reviews yet
                </div>
            )}

            <div className="space-y-4">
                {reviews.map((r, index) => (
                    <div
                        key={r.feedback_id}
                        className={`bg-[#1B1C4A] p-5 rounded-xl border border-[#2A2B6B] transition-all ${
                            r.isTemp ? "opacity-60" : ""
                        }`}
                        style={{
                            animationDelay: `${index * 100}ms`,
                            animation: "fadeIn 0.5s ease-out forwards",
                        }}
                    >
                        <div className="flex gap-4">
                            <img
                                src={
                                    r.avatar
                                        ? r.avatar.startsWith("data:")
                                            ? r.avatar
                                            : `data:image/png;base64,${r.avatar}`
                                        : "/default-avatar.png"
                                }
                                alt={r.name}
                                className="w-10 h-10 rounded-full border-2 border-[#2A2B6B]"
                            />

                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-white font-medium">
                                        {r.name || "Anonymous"}
                                    </span>
                                    <span className="text-xs text-gray-400">
                                        {new Date(
                                            r.created_at,
                                        ).toLocaleDateString()}
                                    </span>
                                </div>

                                {r.rating && (
                                    <div className="text-yellow-400 text-sm mb-2 flex items-center">
                                        {[...Array(r.rating)].map((_, i) => (
                                            <IoStar key={`filled-${i}`} />
                                        ))}

                                        {[...Array(5 - r.rating)].map(
                                            (_, i) => (
                                                <IoStarOutline
                                                    key={`empty-${i}`}
                                                />
                                            ),
                                        )}

                                        <span className="ml-1 text-gray-400 text-xs">
                                            ({r.rating}/5)
                                        </span>
                                    </div>
                                )}

                                <p className="text-gray-300 text-sm">
                                    {r.comment}
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {loading && (
                <div className="text-center py-6 text-gray-400">
                    Loading reviews...
                </div>
            )}

            {hasMore && !loading && reviews.length > 0 && (
                <div className="text-center pt-2">
                    <button
                        onClick={handleLoadMore}
                        className="px-6 py-3 bg-[#1B1C4A] hover:bg-[#25267a] text-white rounded-xl border border-[#2A2B6B] transition-all"
                    >
                        Load More Reviews
                    </button>
                </div>
            )}

            <style jsx>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
        </div>
    );
}

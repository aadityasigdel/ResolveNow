import React, { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";

export default function Review({ complaintId }) {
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

    /* ---------------- Reset on complaint change ---------------- */
    useEffect(() => {
        if (!complaintId) return;
        setReviews([]);
        setPage(1);
        setHasMore(true);
    }, [complaintId]);

    /* ---------------- Fetch Reviews ---------------- */
    useEffect(() => {
        if (!complaintId || !hasMore) return;

        fetchData(
            `${API}/api/review/${complaintId}?page=${page}&limit=${LIMIT}`,
            token,
        );
    }, [complaintId, page]);

    /* ---------------- Handle Response ---------------- */
    useEffect(() => {
        if (!result?.success || !Array.isArray(result.data)) return;

        setReviews((prev) => {
            if (page === 1) return result.data;

            const newData = result.data.filter(
                (r) => !prev.some((p) => p.feedback_id === r.feedback_id),
            );

            return [...prev, ...newData];
        });

        if (result.data.length < LIMIT) setHasMore(false);
    }, [result]);

    /* ---------------- Submit Review (Optimistic) ---------------- */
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

        await postData(
            `${API}/api/review/${complaintId}`,
            { rating, comment },
            token,
            {
                onSuccess: (data) => {
                    setReviews((prev) =>
                        prev.map((r) =>
                            r.feedback_id === tempId
                                ? {
                                    ...data,
                                    name: "You",
                                    avatar: "/default-avatar.png",
                                }
                                : r,
                        ),
                    );
                },
                onError: () => {
                    setReviews((prev) =>
                        prev.filter((r) => r.feedback_id !== tempId),
                    );
                },
            },
        );
    };

    const handleLoadMore = () => setPage((p) => p + 1);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h3 className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400 text-lg font-bold">
                    Community Reviews
                </h3>
                <span className="bg-[#2A2B6B] text-white text-sm px-3 py-1 rounded-full">
                    {reviews.length}{" "}
                    {reviews.length === 1 ? "Review" : "Reviews"}
                </span>
            </div>

            {/* Errors */}
            {(responseError || postError) && (
                <div className="bg-red-900/20 border-l-4 border-red-500 text-red-400 p-4 rounded-lg flex gap-3">
                    <span>⚠️</span>
                    <p className="text-sm flex-1">
                        {responseError || postError}
                    </p>
                </div>
            )}

            {/* Submit Form */}
            <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="bg-gradient-to-br from-[#1B1C4A] to-[#25267a] p-6 rounded-2xl shadow-xl border border-[#2A2B6B]"
            >
                {/* Rating */}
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
                            className={`p-2 rounded-lg transition-all ${rating >= star
                                    ? "text-yellow-400 scale-110"
                                    : "text-gray-500 hover:text-gray-400"
                                }`}
                        >
                            ★
                        </button>
                    ))}
                    <span className="ml-2 text-white font-medium">
                        {rating}.0
                    </span>
                </div>

                {/* Comment */}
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

            {/* Empty State */}
            {reviews.length === 0 && !loading && (
                <div className="text-center py-12 text-gray-400">
                    <div className="text-6xl mb-4">💬</div>
                    No reviews yet
                </div>
            )}

            {/* Reviews List */}
            <div className="space-y-4">
                {reviews.map((r, index) => (
                    <div
                        key={r.feedback_id}
                        className={`bg-[#1B1C4A] p-5 rounded-xl border border-[#2A2B6B] transition-all ${r.isTemp ? "opacity-60" : ""
                            }`}
                        style={{
                            animationDelay: `${index * 100}ms`,
                            animation: "fadeIn 0.5s ease-out forwards",
                        }}
                    >
                        <div className="flex gap-4">
                            <img
                                src={r.avatar ? (r.avatar.startsWith('data:') ? r.avatar : `data:image/png;base64,${r.avatar}`) : "/default-avatar.png"}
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
                                    <div className="text-yellow-400 text-sm mb-2">
                                        {"★".repeat(r.rating)}
                                        {"☆".repeat(5 - r.rating)}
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

            {/* Loading */}
            {loading && (
                <div className="text-center py-6 text-gray-400">
                    Loading reviews...
                </div>
            )}

            {/* Load More */}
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

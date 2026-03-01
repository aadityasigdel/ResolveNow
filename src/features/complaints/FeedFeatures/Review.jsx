import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import useFetchData from "../../../hooks/FetchData";
import usePostData from "../../../hooks/PostData";

export default function Review({ complaintId }) {
    const token = useSelector((state) => state.auth.token);
    const API = "http://localhost:3000";

    const { fetchData, result, loading, responseError } = useFetchData();
    const {
        postData,
        responseError: postError,
        loading: posting,
    } = usePostData();

    const [page, setPage] = useState(1);
    const [reviews, setReviews] = useState([]);
    const [hasMore, setHasMore] = useState(true);

    const LIMIT = 5;

    // reset when complaint changes
    useEffect(() => {
        if (!complaintId) return;
        setReviews([]);
        setPage(1);
        setHasMore(true);
    }, [complaintId]);

    // fetch reviews
    useEffect(() => {
        if (!complaintId || !hasMore) return;

        fetchData(
            `${API}/api/review/${complaintId}?page=${page}&limit=${LIMIT}`,
            token,
        );
    }, [complaintId, page, hasMore]);

    // handle response
    useEffect(() => {
        if (!result?.success || !Array.isArray(result.data)) return;

        setReviews((prev) =>
            page === 1
                ? result.data
                : [
                      ...prev,
                      ...result.data.filter(
                          (r) =>
                              !prev.some(
                                  (p) => p.feedback_id === r.feedback_id,
                              ),
                      ),
                  ],
        );

        if (result.data.length < LIMIT) setHasMore(false);
    }, [result, page]);

    // submit review (optimistic)
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;

        const temp = {
            feedback_id: `temp-${Date.now()}`,
            name: "You",
            avatar: "/default-avatar.png",
            comment,
            rating,
            created_at: new Date().toISOString(),
            isTemp: true,
        };

        setReviews((prev) => [temp, ...prev]);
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
                            r.feedback_id === temp.feedback_id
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
                        prev.filter((r) => r.feedback_id !== temp.feedback_id),
                    );
                },
            },
        );
    };

    const formatted = useMemo(
        () =>
            reviews.map((r) => ({
                id: r.feedback_id,
                user: r.name || "Anonymous",
                avatar: r.avatar || "/default-avatar.png",
                message: r.comment || "",
                rating: r.rating,
                createdAt: r.created_at,
                isTemp: r.isTemp,
            })),
        [reviews],
    );

    return (
        <div className="mt-6">
            <h3 className="text-white text-lg font-semibold mb-4">
                Reviews ({reviews.length})
            </h3>

            {(responseError || postError) && (
                <div className="bg-red-900/20 border border-red-700 text-red-400 p-3 rounded mb-4">
                    {responseError || postError}
                </div>
            )}

            {/* submit form */}
            <form
                onSubmit={handleSubmit}
                className="bg-[#1B1C4A] p-4 rounded-xl mb-6"
            >
                <div className="mb-2">
                    <label className="text-white text-sm">Rating</label>
                    <select
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                        className="ml-2 bg-[#2A2B6B] text-white px-2 py-1 rounded"
                        disabled={posting}
                    >
                        {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>
                                {n} ⭐
                            </option>
                        ))}
                    </select>
                </div>

                <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Write review..."
                    rows={3}
                    className="w-full bg-[#2A2B6B] text-white p-2 rounded"
                    disabled={posting}
                />

                <button
                    type="submit"
                    disabled={posting || !comment.trim()}
                    className="mt-3 px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
                >
                    {posting ? "Submitting..." : "Submit"}
                </button>
            </form>

            {/* list */}
            {formatted.length === 0 && !loading && (
                <div className="text-gray-400 text-sm text-center">
                    No reviews yet.
                </div>
            )}

            <div className="space-y-4">
                {formatted.map((r) => (
                    <div
                        key={r.id}
                        className={`flex gap-3 bg-[#1B1C4A] p-4 rounded-xl ${
                            r.isTemp ? "opacity-60" : ""
                        }`}
                    >
                        <img
                            src={r.avatar}
                            alt={r.user}
                            className="w-9 h-9 rounded-full"
                            onError={(e) =>
                                (e.target.src = "/default-avatar.png")
                            }
                        />

                        <div>
                            <div className="text-white text-sm font-medium">
                                {r.user}
                                {r.isTemp && (
                                    <span className="ml-2 text-xs">
                                        (sending...)
                                    </span>
                                )}
                            </div>
                            <div className="text-xs text-gray-400">
                                {new Date(r.createdAt).toLocaleString()}
                            </div>
                            {r.rating && (
                                <div className="text-yellow-400 text-xs">
                                    ⭐ {r.rating}
                                </div>
                            )}
                            <p className="text-gray-300 text-sm mt-1">
                                {r.message}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {loading && (
                <p className="text-gray-400 text-sm mt-4">Loading...</p>
            )}

            {hasMore && !loading && formatted.length > 0 && (
                <div className="text-center mt-4">
                    <button
                        onClick={() => setPage((p) => p + 1)}
                        className="px-4 py-2 bg-[#1B1C4A] rounded text-sm"
                    >
                        Load More
                    </button>
                </div>
            )}
        </div>
    );
}

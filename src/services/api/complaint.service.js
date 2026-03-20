import { api } from "./apiClient";

export const complaintService = {
    getFeed: async (lat, lng, page = 1) => {
        return await api.get(`/post/feed?lat=${lat}&lng=${lng}&page=${page}`);
    },

    getComplaintImage: async (id) => {
        const token = localStorage.getItem("token");
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/post/${id}/image`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) return null;
        return await response.blob();
    },

    submitComplaint: async (complaintData) => {
        return await api.post("/complaint/submit", complaintData);
    },

    getReviews: async (complaintId) => {
        return await api.get(`/feedback/${complaintId}`);
    },

    addReview: async (reviewData) => {
        return await api.post("/feedback/add", reviewData);
    },

    vote: async (voteData) => {
        return await api.post("/vote/add", voteData);
    },
};

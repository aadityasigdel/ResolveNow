import { API_BASE_URL } from "../constants/config";

/**
 * Common API fetch wrapper
 */
async function request(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json",
        ...options.headers,
    };

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers,
    };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();

        if (!response.ok) {
            // Standardizing error messages from backend
            const errorMessage = data.message || data.error || "A server error occurred";
            if (response.status === 401) {
                // Potential logout logic here
            }
            return { error: errorMessage, status: response.status, success: false };
        }

        return { data: data.data || data, success: true };
    } catch (err) {
        console.error("API call failed:", err);
        return { error: err.message || "Network request failed", success: false };
    }
}

export const api = {
    get: (url, options) => request(url, { ...options, method: "GET" }),
    post: (url, body, options) => request(url, { ...options, method: "POST", body: JSON.stringify(body) }),
    put: (url, body, options) => request(url, { ...options, method: "PUT", body: JSON.stringify(body) }),
    delete: (url, options) => request(url, { ...options, method: "DELETE" }),
};

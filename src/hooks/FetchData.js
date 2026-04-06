import { useState, useCallback } from "react";

/**
 * Custom Hook for standard API GET requests
 */
export default function useFetchData() {
    const [result, setResult] = useState(null);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [statusCode, setStatusCode] = useState(null);

    const fetchData = useCallback(async (url, token = null) => {
        setLoading(true);
        setResponseError(null);
        setStatusCode(null);

        try {
            const headers = {
                "Content-Type": "application/json",
            };

            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }

            const response = await fetch(url, { headers });
            setStatusCode(response.status);

            const text = await response.text();
            let data;
            try {
                data = text ? JSON.parse(text) : {};
            } catch (e) {
                data = { message: text };
            }

            if (!response.ok) {
                // Specialized handling for unauthorized
                if (response.status === 401) {
                    setResponseError("Session expired. Please login again.");
                } else {
                    setResponseError(data.message || data.error || "An error occurred");
                }
                return null;
            }

            setResult(data);
            return data;
        } catch (error) {
            setResponseError(error.message || "Network connection failed");
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    return {
        fetchData,
        result,
        responseError,
        loading,
        statusCode,
    };
}

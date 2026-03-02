import { useState, useCallback } from "react";

export default function useFetchData() {
    const [result, setResult] = useState(null);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorCode, setErrorCode] = useState(null);
    const [statusCode, setStatusCode] = useState(null);

    const fetchData = useCallback(
        async ({
            url,
            method = "GET",
            token = null,
            body = null,
            responseType = "json",
        }) => {
            setLoading(true);
            setResponseError(null);
            setErrorCode(null);
            setStatusCode(null);

            try {
                const headers = {};

                if (token) {
                    headers["Authorization"] = `Bearer ${token}`;
                }

                if (body && responseType === "json") {
                    headers["Content-Type"] = "application/json";
                }

                const response = await fetch(url, {
                    method,
                    headers,
                    body: body ? JSON.stringify(body) : null,
                });

                setStatusCode(response.status);

                let data;

                if (responseType === "blob") {
                    data = await response.blob();
                } else if (responseType === "text") {
                    data = await response.text();
                } else {
                    // Safe JSON parse
                    try {
                        data = await response.json();
                    } catch {
                        data = null;
                    }
                }

                if (!response.ok) {
                    setErrorCode(response.status);
                    setResponseError(
                        data?.error ||
                        data?.message ||
                        "Request failed"
                    );
                    return null;
                }

                setResult(data);
                return data;

            } catch (error) {
                setResponseError(error.message || "Network error");
                return null;
            } finally {
                setLoading(false);
            }
        },
        []
    );

    return {
        fetchData,
        result,
        responseError,
        loading,
        errorCode,
        statusCode,
    };
}
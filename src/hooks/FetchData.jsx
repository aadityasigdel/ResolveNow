import { useState } from "react";

export default function useFetchData() {
    const [result, setResult] = useState([]);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorCode, setErrorCode] = useState(null);
    const [statusCode, setStatusCode] = useState(null);

    const fetchData = async (url, token = null) => {
        setLoading(true);
        setResponseError(null);
        setErrorCode(null);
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

            const data = await response.json();

            if (!response.ok) {
                setErrorCode(response.status);
                setResponseError(data.message || "Failed to fetch data");
                return;
            }

            setResult(data);
        } catch (error) {
            setResponseError(error.message || "Network error");
        } finally {
            setLoading(false);
        }
    };

    return {
        fetchData,
        result,
        responseError,
        loading,
        errorCode,
        statusCode,
    };
}

import { useState } from "react";

export default function useFetchData() {
    const [result, setResult] = useState([]);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorCode, setErrorCode] = useState(null);
    const [statusCode, setStatusCode] = useState(null);

    const fetchData = async (url) => {
        setLoading(true);
        setResponseError(null);
        setErrorCode(null);
        setStatusCode(null);

        try {
            const response = await fetch(url);
            setStatusCode(response.status);

            const data = await response.json();

            if (!response.ok) {
                setErrorCode(response.status);
                setResponseError(data.message || "Failed to fetch data");
                return;
            }

            // set Data to hooks
            setResult(data);
        } catch (error) {
            // Display Errors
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

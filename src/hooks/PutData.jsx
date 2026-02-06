import { useState } from "react";

export default function usePutData() {
    const [result, setResult] = useState(null);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorCode, setErrorCode] = useState(null);
    const [statusCode, setStatusCode] = useState(null);

    // Accept an optional token as 3rd argument
    const putData = async (url, updateFormData, token) => {
        setLoading(true);
        setResponseError(null);
        setErrorCode(null);
        setStatusCode(null);

        try {
            const headers = {
                "Content-Type": "application/json",
            };

            // Add token to Authorization header if provided
            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }

            const response = await fetch(url, {
                method: "PUT",
                headers,
                body: JSON.stringify(updateFormData),
            });

            setStatusCode(response.status);

            const data = await response.json();

            if (!response.ok) {
                setErrorCode(response.status);
                setResponseError(data?.message || "Failed to update");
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
        putData,
        result,
        responseError,
        loading,
        errorCode,
        statusCode,
    };
}

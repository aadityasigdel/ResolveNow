import { useState } from "react";

export default function usePostData() {
    const [result, setResult] = useState(null);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorCode, setErrorCode] = useState(null);
    const [statusCode, setStatusCode] = useState(null);

    const postData = async (url, newFormData) => {
        setLoading(true);
        setResponseError(null);
        setErrorCode(null);
        setStatusCode(null);

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newFormData),
            });

            setStatusCode(response.status);
            const data = await response.json();

            if (!response.ok) {
                setErrorCode(response.status);
                setResponseError(data.message || "Something went wrong");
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
        postData,
        result,
        responseError,
        loading,
        errorCode,
        statusCode,
    };
}

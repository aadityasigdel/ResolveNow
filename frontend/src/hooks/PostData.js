import { useState } from "react";

export default function usePostData() {
    const [result, setResult] = useState(null);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorCode, setErrorCode] = useState(null);
    const [statusCode, setStatusCode] = useState(null);

    const postData = async (url, dataToSend, token) => {
        setLoading(true);
        setResponseError(null);
        setErrorCode(null);
        setStatusCode(null);
        setResult(null);

        try {
            const isFormData = dataToSend instanceof FormData;

            const headers = {};

            if (!isFormData) {
                headers["Content-Type"] = "application/json";
            }

            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }

            const response = await fetch(url, {
                method: "POST",
                headers,
                body: isFormData
                    ? dataToSend
                    : JSON.stringify(dataToSend),
            });

            setStatusCode(response.status);

            const contentType = response.headers.get("content-type");

            const responseData =
                contentType && contentType.includes("application/json")
                    ? await response.json()
                    : null;

            if (!response.ok) {
                setErrorCode(response.status);
                setResponseError(
                    responseData?.error ||
                    responseData?.message ||
                    "Something went wrong"
                );
                return null;
            }

            setResult(responseData);
            return responseData;

        } catch (error) {
            setResponseError(error.message || "Network error");
            return null;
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
        setResult,
    };
}
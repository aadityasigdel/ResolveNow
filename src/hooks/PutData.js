import { useState } from "react";

export default function usePutData() {
    const [result, setResult] = useState(null);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorCode, setErrorCode] = useState(null);
    const [statusCode, setStatusCode] = useState(null);

   
    const putData = async (url, updateFormData, token) => {
        setLoading(true);
        setResponseError(null);
        setErrorCode(null);
        setStatusCode(null);

        try {
            const isFormData = updateFormData instanceof FormData;

            const headers = {};

            if (!isFormData) {
                headers["Content-Type"] = "application/json";
            }

       
            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }

            const response = await fetch(url, {
                method: "PUT",
                headers,
                body: isFormData
                    ? updateFormData
                    : JSON.stringify(updateFormData),
            });

            setStatusCode(response.status);

            const data = await response.json();

            if (!response.ok) {
                setErrorCode(response.status);
                setResponseError(data?.message || data?.error || "Unable to save changes right now. Please try again.");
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

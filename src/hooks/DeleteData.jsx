import { useState } from "react";

export default function useDeleteData() {
    const [result, setResult] = useState(null);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorCode, setErrorCode] = useState(null);
    const [statusCode, setStatusCode] = useState(null);

    const deleteData = async (url) => {
        setLoading(true);
        setResponseError(null);
        setErrorCode(null);
        setStatusCode(null);

        try {
            const response = await fetch(url, {
                method: "DELETE",
            });

            setStatusCode(response.status);

            // some APIs return empty body on delete
            let data = null;
            try {
                data = await response.json();
            } catch {
                data = null;
            }

            if (!response.ok) {
                setErrorCode(response.status);
                setResponseError(data?.message || "Failed to delete");
                return;
            }

            setResult(data || { success: true });
        } catch (error) {
            setResponseError(error.message || "Network error");
        } finally {
            setLoading(false);
        }
    };

    return {
        deleteData,
        result,
        responseError,
        loading,
        errorCode,
        statusCode,
    };
}

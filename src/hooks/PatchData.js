import { useState } from "react";
export default function usePatchData() {
    const [result, setResult] = useState(null);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);

    const patchData = async (url, body = {}, token) => {
        setLoading(true);
        setResponseError(null);
        setResult(null);

        try {
            const headers = {
                "Content-Type": "application/json",
            };

            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }

            const response = await fetch(url, {
                method: "PATCH",
                headers,
                body: JSON.stringify(body),
            });

            const data = await response.json();

            if (!response.ok) {
                const message = data?.message || "Update failed";
                setResponseError(message);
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

    return { patchData, result, responseError, loading };
}
import { useCallback, useEffect, useState } from "react";
import useFetchData from "../../../hooks/FetchData";

const API_URL = import.meta.env.VITE_API_BASE_URL + "";

export function useChatConversations(token) {
    const { fetchData, result, loading } = useFetchData();
    const [conversations, setConversations] = useState([]);

    const refreshConversations = useCallback(() => {
        if (!token) return;
        fetchData(`${API_URL}/api/conversations`, token);
    }, [token, fetchData]);

    useEffect(() => {
        refreshConversations();
    }, [refreshConversations]);

    useEffect(() => {
        if (result?.data) {
            setConversations(result.data);
        }
    }, [result]);

    return { conversations, setConversations, loading, refreshConversations };
}
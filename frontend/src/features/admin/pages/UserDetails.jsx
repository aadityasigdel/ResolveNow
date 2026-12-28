import { useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { IoMdArrowRoundBack } from "react-icons/io";
import useFetchData from "../../../hooks/FetchData.js";
import { toast } from "react-hot-toast";

import UserCard from "../ui/AdminLayout/User/Userdetails/UserCard.jsx";

export default function UserDetails() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result, responseError, loading } = useFetchData();

    useEffect(() => {
        if (token) {
            fetchData(
                `${import.meta.env.VITE_API_BASE_URL}/admin/user/${userId}`,
                token,
            );
        }
    }, [userId, token]);

    const user = useMemo(() => {
        if (!result) return null;
        return result.user || result.data || result;
    }, [result]);
    const role = user?.role;

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

    return (
        <div data-theme="dark" className="app-shell">
            <div className="max-w-3xl mx-auto p-6">
                <header className="flex items-center gap-4 mb-6">
                    <button type="button" onClick={() => navigate(-1)} className="icon-button p-2" aria-label="Go back">
                        <IoMdArrowRoundBack aria-hidden="true" />
                    </button>
                    <h1 className="page-title">User Details</h1>
                </header>

                {loading && (
                    <p className="empty-state" role="status">
                        Loading user...
                    </p>
                )}

                {user && !loading && !responseError && (
                    <UserCard
                        user={user}
                        onEdit={() =>
                            navigate(`/admin/${role}/user/edit/${userId}`)
                        }
                    />
                )}
            </div>
        </div>
    );
}

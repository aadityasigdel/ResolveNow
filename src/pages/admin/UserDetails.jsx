import { useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import useFetchData from "../../hooks/FetchData.js";
import { toast } from "react-hot-toast";

import UserCard from "../../features/admin/components/AdminLayout/User/Userdetails/UserCard.jsx";

export default function UserDetails() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result, responseError, loading } = useFetchData();

    useEffect(() => {
        if (token) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/admin/user/${userId}`, token);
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
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white ">
            <Navbar />
            <div className="max-w-3xl mx-auto p-6">
                <div className="flex items-center gap-4 mb-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-[#25267a]/40 rounded-lg"
                    >
                        ←
                    </button>
                    <h1 className="text-3xl font-bold">User Details</h1>
                </div>

                {loading && (
                    <p className="text-gray-400 text-center">Loading user...</p>
                )}

                {/* Error handled by React Hot Toast */}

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

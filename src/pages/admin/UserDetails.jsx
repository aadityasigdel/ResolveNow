import { useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../../components/Layout/Navbar";
import useFetchData from "../../hooks/FetchData.js";

import UserCard from "../../components/AdminLayout/User/Userdetails/UserCard.jsx";

export default function UserDetails() {
    const { userId } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result, responseError, loading } = useFetchData();

    useEffect(() => {
        if (token) {
           fetchData(`http://localhost:3000/admin/user/${userId}`, token);
        }
    }, [userId, token]);

    const user = useMemo(() => {
        if (!result) return null;
        return result.user || result.data || result;
    }, [result]);
    const role = user?.role;

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] text-white">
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

                {responseError && (
                    <p className="text-red-400 text-center">{responseError}</p>
                )}

                {user && !loading && !responseError && (
                    <UserCard
                        user={user}
                        onEdit={() =>
                            navigate(`/admin/${role}/user/edit/${userId}`)
                        }
                        onBack={() => navigate("/admin/user")}
                    />
                )}
            </div>
        </div>
    );
}

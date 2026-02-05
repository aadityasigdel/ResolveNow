import { useEffect } from "react";
import { useSelector } from "react-redux";
import Navbar from "../../components/Layout/Navbar";
import useFetchData from "../../hooks/FetchData";

import ProfileHeader from "../../components/Layout/Profile/ProfileHeader";
import StatsSection from "../../components/Layout/Profile/StatsSection";

export default function Profile() {
    const token = useSelector((state) => state.auth.token);
    const users = useSelector((state) => state.auth.user);
    const userId = users?.user_id;

    const { fetchData, result, loading, responseError } = useFetchData();

    useEffect(() => {
        if (!token || !userId) return;

        fetchData(`http://localhost:3000/api/getuser/${userId}`, token);
    }, [userId, token]);

    console.log("TOKEN:", token);
    console.log("USER ID:", userId);
    console.log("RESULT:", result);

    if (loading) return <p className="text-white p-10">Loading profile...</p>;
    if (responseError)
        return <p className="text-red-400 p-10">{responseError}</p>;
    if (!result?.data)
        return <p className="text-gray-400 p-10">No profile data</p>;

    const user = result.data;

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0b132b] to-[#020617]">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>

            <div className="max-w-5xl mx-auto px-6 py-10 text-white">
                <ProfileHeader user={user} />
                <StatsSection userId={user.user_id} />
            </div>
        </div>
    );
}

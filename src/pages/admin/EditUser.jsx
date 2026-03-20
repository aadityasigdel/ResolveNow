import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import useFetchData from "../../hooks/FetchData";
import usePutData from "../../hooks/PutData";

import EditUserForm from "../../features/admin/components/AdminLayout/User/EditUser/EditUserForm";

export default function EditUser() {
    const { userId, role } = useParams();
    const navigate = useNavigate();
    const token = useSelector((state) => state.auth.token);

    const { fetchData, result } = useFetchData();
    const { putData, loading: saving, responseError } = usePutData();

    const [form, setForm] = useState({
        name: "",
        contact_number: "",
        address: "",
        bio: "",
        avatar: "",
        org_type: "",
        org_description: "",
    });

    useEffect(() => {
        if (token) {
            fetchData(`${import.meta.env.VITE_API_BASE_URL}/admin/user/${userId}`, token);
        }
    }, [userId, token]);

    useEffect(() => {
        if (result?.user || result?.data) {
            const u = result.user || result.data;
            setForm({
                name: u.name || "",
                contact_number: u.contact_number || "",
                address: u.address || "",
                bio: u.bio || "",
                avatar: u.avatar || "",
                org_type: u.org_type || "",
                org_description: u.org_description || "",
            });
        }
    }, [result]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await putData(`${import.meta.env.VITE_API_BASE_URL}/admin/user/${userId}`, form, token);
        navigate(-1);
    };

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
                    <h1 className="text-3xl font-bold">Edit User</h1>
                </div>

                <EditUserForm
                    role={role}
                    form={form}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                    saving={saving}
                    error={responseError}
                    onCancel={() => navigate(-1)}
                />
            </div>
        </div>
    );
}

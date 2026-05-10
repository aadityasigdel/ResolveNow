import { UserCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginSuccess } from "../../../app/store/AuthSlice";
import useFetchData from "../../../hooks/FetchData.js";
import usePutData from "../../../hooks/PutData.js";
import AvatarUpload from "../ui/EditUser/AvatarUpload";
import GeneralInfoForm from "../ui/EditUser/GeneralInfoForm";
import SecuritySettingsForm from "../ui/EditUser/SecuritySettingsForm";

export default function EditUser() {
    const token = useSelector((state) => state.auth.token);
    const users = useSelector((state) => state.auth.user);
    const userId = users?.user_id;
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const {
        putData,
        loading,
        responseError,
        result: updateResult,
    } = usePutData();

    const { fetchData, result: userData } = useFetchData();

    const [formData, setFormData] = useState({
        name: "",
        contactNumber: "",
        address: "",
        avatar: null,
        bio: "",
        orgType: "",
        orgDescription: "",
    });

    const [avatarPreview, setAvatarPreview] = useState("");

    useEffect(() => {
        if (!token || !userId) return;
        fetchData(
            `${import.meta.env.VITE_API_BASE_URL}/api/user/${userId}`,
            token,
        );
    }, [userId, token]);

    useEffect(() => {
        if (userData?.data) {
            const data = userData.data;

            setFormData({
                name: data.name || "",
                contactNumber: data.contact_number || "",
                address: data.address || "",
                avatar: null,
                bio: data.bio || "",
                orgType: data.org_type || "",
                orgDescription: data.org_description || "",
            });

            if (data.avatar) {
                setAvatarPreview(
                    data.avatar.startsWith("data:")
                        ? data.avatar
                        : `data:image/jpeg;base64,${data.avatar}`,
                );
            }
        }
    }, [userData]);

    const handleBack = () => {
        navigate(-1);
    };
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setFormData((prev) => ({
            ...prev,
            avatar: file,
        }));

        const reader = new FileReader();
        reader.onloadend = () => {
            setAvatarPreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const clearAvatar = () => {
        setFormData((prev) => ({
            ...prev,
            avatar: null,
        }));
        setAvatarPreview("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userId) return;

        const form = new FormData();
        form.append("name", formData.name);
        form.append("contactNumber", formData.contactNumber);
        form.append("address", formData.address);
        form.append("bio", formData.bio);
        form.append("orgType", formData.orgType);
        form.append("orgDescription", formData.orgDescription);

        if (formData.avatar instanceof File) {
            form.append("avatar", formData.avatar);
        }

        await putData(
            import.meta.env.VITE_API_BASE_URL + "/api/user/edit",
            form,
            token,
        );
    };

    useEffect(() => {
        if (updateResult?.user) {
            dispatch(loginSuccess({ token, user: updateResult.user }));
            navigate(-1);
        } else if (responseError) {
        }
    }, [updateResult, responseError, dispatch, navigate, token]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a]">
            <div className="max-w-4xl mx-auto px-4 py-8">
                <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-2 px-3 py-2 text-sm mb-2 font-medium text-white 
               bg-[#1B1C4A]/50 rounded-lg border border-gray-700/40 
               transition-all duration-200 ease-in-out"
                    aria-label="Go back"
                >
                    Back
                </button>

                <div className="bg-[#1B1C4A]/40 backdrop-blur-sm rounded-2xl border border-white/10 shadow-xl overflow-hidden">
                    <div className="relative px-8 pt-8 pb-6 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-b border-white/10">
                        <div className="flex items-center gap-4">
                            <div className="p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
                                <UserCircle className="h-8 w-8 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-white">
                                    Edit Profile
                                </h2>
                                <p className="text-gray-400 text-sm mt-1">
                                    Update your personal information
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-8">
                        {responseError && (
                            <div className="mb-4 text-red-400">
                                {responseError}
                            </div>
                        )}

                        <AvatarUpload
                            avatarPreview={avatarPreview}
                            onFileChange={handleFileChange}
                            onClearAvatar={clearAvatar}
                        />

                        <GeneralInfoForm
                            formData={formData}
                            handleChange={handleChange}
                            handleSubmit={handleSubmit}
                            loading={loading}
                            userRole={users?.role}
                        />
                    </div>
                </div>

                <SecuritySettingsForm token={token} />
            </div>
        </div>
    );
}

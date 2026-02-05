import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import usePostData from "../../hooks/PostData";

import {
    FaBus,
    FaCamera,
    FaCheckCircle,
    FaGraduationCap,
    FaHeartbeat,
    FaLeaf,
    FaMapMarkerAlt,
    FaRoad,
    FaShieldAlt,
    FaSpinner,
    FaStar,
    FaTimes,
    FaUpload,
} from "react-icons/fa";
import { GiWaterTank } from "react-icons/gi";
import { MdCleanHands } from "react-icons/md";

export default function ComplaintSubmit() {
    const token = useSelector((state) => state.auth.token);
    const navigate = useNavigate();

    const { postData, result, loading, responseError } = usePostData();

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        priority: "Medium",
        latitude: "",
        longitude: "",
        address: "",
        img_proof: "",
    });

    const [imagePreview, setImagePreview] = useState(null);
    const [isGettingLocation, setIsGettingLocation] = useState(false);

    const categories = [
        { value: "Infrastructure", icon: <FaRoad /> },
        { value: "Sanitation", icon: <MdCleanHands /> },
        { value: "Water Supply", icon: <GiWaterTank /> },
        { value: "Safety", icon: <FaShieldAlt /> },
        { value: "Transport", icon: <FaBus /> },
        { value: "Environment", icon: <FaLeaf /> },
        { value: "Healthcare", icon: <FaHeartbeat /> },
        { value: "Education", icon: <FaGraduationCap /> },
        { value: "Other", icon: <FaStar /> },
    ];

    useEffect(() => {
        const draft = localStorage.getItem("complaintDraft");
        if (draft) setForm(JSON.parse(draft));
    }, []);

    useEffect(() => {
        localStorage.setItem("complaintDraft", JSON.stringify(form));
    }, [form]);

    useEffect(() => {
        if (result?.success) {
            localStorage.removeItem("complaintDraft");
            setTimeout(() => {
                navigate(`/complaint/${result.data.complaint_id}`);
            }, 2000);
        }
    }, [result]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
            setForm((prev) => ({ ...prev, img_proof: "uploaded_image_url" }));
        };
        reader.readAsDataURL(file);
    };

    const getCurrentLocation = () => {
        setIsGettingLocation(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                setForm((prev) => ({
                    ...prev,
                    latitude: latitude.toFixed(6),
                    longitude: longitude.toFixed(6),
                    address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
                }));
                setIsGettingLocation(false);
            },
            () => setIsGettingLocation(false),
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            category: form.category,
            priority: form.priority,
            latitude: form.latitude || null,
            longitude: form.longitude || null,
            address: form.address.trim(),
            img_proof: form.img_proof,
        };

        postData("http://localhost:3000/api/complaint/create", payload, token);
    };

    const SuccessCard = ({ complaint }) => (
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-5 mb-6">
            <div className="flex items-center gap-2 mb-3">
                <FaCheckCircle className="text-green-400 text-xl" />
                <h3 className="text-white font-bold">
                    Complaint #{complaint.complaint_id} Submitted
                </h3>
            </div>
            <p className="text-gray-300 text-sm">
                {complaint.title} — {complaint.category}
            </p>
            <p className="text-gray-400 text-xs mt-2">
                Redirecting to details...
            </p>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0b132b] to-[#020617] py-10 px-4">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold text-white text-center mb-8">
                    Report an Issue
                </h1>

                {result?.success && <SuccessCard complaint={result.data} />}

                {!result?.success && (
                    <form
                        onSubmit={handleSubmit}
                        className="bg-[#1B1C4A] border border-[#3d3f99]/30 rounded-xl p-6 space-y-6"
                    >
                        <input
                            name="title"
                            placeholder="Title"
                            value={form.title}
                            onChange={handleChange}
                            className="w-full p-3 rounded bg-[#0f1029] text-white"
                            required
                        />

                        <textarea
                            name="description"
                            placeholder="Description"
                            value={form.description}
                            onChange={handleChange}
                            className="w-full p-3 rounded bg-[#0f1029] text-white min-h-[120px]"
                            required
                        />

                        <div className="grid grid-cols-3 gap-2">
                            {categories.map((c) => (
                                <button
                                    key={c.value}
                                    type="button"
                                    onClick={() =>
                                        setForm((p) => ({
                                            ...p,
                                            category: c.value,
                                        }))
                                    }
                                    className={`p-3 rounded border ${
                                        form.category === c.value
                                            ? "bg-blue-600 border-blue-500"
                                            : "bg-[#0f1029] border-[#25267a]"
                                    }`}
                                >
                                    <div className="text-white text-lg">
                                        {c.icon}
                                    </div>
                                    <div className="text-xs text-white">
                                        {c.value}
                                    </div>
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-2">
                            {["Low", "Medium", "High"].map((p) => (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={() =>
                                        setForm((prev) => ({
                                            ...prev,
                                            priority: p,
                                        }))
                                    }
                                    className={`flex-1 p-2 rounded ${
                                        form.priority === p
                                            ? "bg-blue-600 text-white"
                                            : "bg-[#0f1029] text-gray-400"
                                    }`}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={getCurrentLocation}
                            className="text-blue-400 text-sm"
                        >
                            <FaMapMarkerAlt className="inline mr-1" />
                            Use my location
                        </button>

                        <input
                            name="address"
                            placeholder="Address"
                            value={form.address}
                            onChange={handleChange}
                            className="w-full p-3 rounded bg-[#0f1029] text-white"
                            required
                        />

                        <label className="block border-dashed border-2 border-gray-600 p-4 text-center rounded cursor-pointer">
                            <FaCamera className="mx-auto text-gray-400" />
                            <p className="text-gray-300 text-sm">
                                Upload image (optional)
                            </p>
                            <input
                                type="file"
                                hidden
                                onChange={handleImageUpload}
                            />
                        </label>

                        {imagePreview && (
                            <div className="relative">
                                <img
                                    src={imagePreview}
                                    className="w-full h-40 object-cover rounded"
                                />
                                <button
                                    type="button"
                                    onClick={() => setImagePreview(null)}
                                    className="absolute top-2 right-2 bg-red-500 p-2 rounded-full text-white"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                        )}

                        {responseError && (
                            <div className="bg-red-500/10 border border-red-500/30 p-3 rounded text-red-400 text-center">
                                {responseError}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded text-white flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <FaSpinner className="animate-spin" />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    <FaUpload />
                                    Submit Complaint
                                </>
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}

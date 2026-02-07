import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import usePostData from "../../hooks/PostData";
import Button from "../../components/UI/Button";
import InputField from "../../components/UI/InputField";
import Navbar from "../../components/Layout/Navbar";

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
        setImagePreview(form.img_proof || null);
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
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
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
        <div className="min-h-screen bg-gradient-to-b from-[#0b132b] to-[#020617] ">
            <Navbar />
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
                        {/* Title */}
                        <InputField
                            label="Title"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Enter complaint title"
                            required
                        />

                        {/* Description */}
                        <InputField
                            label="Description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Enter description"
                            as="textarea"
                            rows={4}
                            required
                        />

                        {/* Category */}
                        <div className="grid grid-cols-3 gap-2">
                            {categories.map((c) => (
                                <Button
                                    key={c.value}
                                    type="button"
                                    variant={
                                        form.category === c.value
                                            ? "primary"
                                            : "secondary"
                                    }
                                    onClick={() =>
                                        setForm((p) => ({
                                            ...p,
                                            category: c.value,
                                        }))
                                    }
                                    className="flex flex-col items-center gap-1 text-xs py-2 px-0"
                                >
                                    {c.icon}
                                    {c.value}
                                </Button>
                            ))}
                        </div>

                        {/* Priority */}
                        <div className="flex gap-2">
                            {["Low", "Medium", "High"].map((p) => (
                                <Button
                                    key={p}
                                    type="button"
                                    variant={
                                        form.priority === p
                                            ? "primary"
                                            : "secondary"
                                    }
                                    onClick={() =>
                                        setForm((prev) => ({
                                            ...prev,
                                            priority: p,
                                        }))
                                    }
                                    className="flex-1 py-2"
                                >
                                    {p}
                                </Button>
                            ))}
                        </div>

                        {/* Location */}
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={getCurrentLocation}
                            disabled={isGettingLocation}
                            className="flex items-center gap-2"
                        >
                            <FaMapMarkerAlt />
                            {isGettingLocation
                                ? "Getting location..."
                                : "Use my location"}
                        </Button>

                        <InputField
                            label="Address"
                            name="address"
                            value={form.address}
                            onChange={handleChange}
                            placeholder="Enter address"
                            required
                        />

                        {/* Image URL */}
                        <InputField
                            label="Image URL (optional)"
                            name="img_proof"
                            value={form.img_proof}
                            onChange={handleChange}
                            placeholder="https://example.com/image.jpg"
                        />

                        {/* Preview */}
                        {imagePreview && (
                            <div className="relative">
                                <img
                                    src={imagePreview}
                                    className="w-full h-40 object-cover rounded"
                                />
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() =>
                                        setForm((prev) => ({
                                            ...prev,
                                            img_proof: "",
                                        }))
                                    }
                                    className="absolute top-2 right-2 p-2 rounded-full bg-red-500 text-white"
                                >
                                    <FaTimes />
                                </Button>
                            </div>
                        )}

                        {/* Error */}
                        {responseError && (
                            <div className="bg-red-500/10 border border-red-500/30 p-3 rounded text-red-400 text-center">
                                {responseError}
                            </div>
                        )}

                        {/* Submit */}
                        <Button
                            type="submit"
                            fullWidth
                            disabled={loading}
                            className="flex items-center justify-center gap-2 py-3"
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
                        </Button>
                    </form>
                )}
            </div>
        </div>
    );
}

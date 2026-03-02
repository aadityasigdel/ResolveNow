import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import usePostData from "../../hooks/PostData.js";
import Navbar from "../../components/Layout/Navbar";

import {
    FaCheckCircle,
    FaExclamationTriangle,
    FaSpinner,
    FaUpload,
    FaTimes,
    FaCrosshairs,
    FaRoad,
    FaBus,
    FaLeaf,
    FaShieldAlt,
    FaStar,
    FaHeartbeat,
    FaGraduationCap,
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
        address: "",
        img_proof: "",
        latitude: "",
        longitude: "",
    });

    const [imagePreview, setImagePreview] = useState("");
    const [showSuccess, setShowSuccess] = useState(false);
    const [showError, setShowError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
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
        if (result?.success) {
            setShowSuccess(true);
            setTimeout(() => navigate("/home"), 2000);
        }
    }, [result, navigate]);

    useEffect(() => {
        if (responseError) {
            setErrorMessage(responseError);
            setShowError(true);
        }
    }, [responseError]);

    useEffect(() => {
        setImagePreview(form.img_proof);
    }, [form.img_proof]);

    const handleChange = (e) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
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
            () => {
                setErrorMessage("Could not get location");
                setShowError(true);
                setIsGettingLocation(false);
            },
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!form.category) {
            setErrorMessage("Please select a category");
            setShowError(true);
            return;
        }

        if (!form.address) {
            setErrorMessage("Please enter an address");
            setShowError(true);
            return;
        }

        const formData = new FormData();

        formData.append("title", form.title.trim());
        formData.append("description", form.description.trim());
        formData.append("category", form.category);
        formData.append("priority", form.priority);
        formData.append("address", form.address.trim());

        if (form.latitude) formData.append("latitude", form.latitude);

        if (form.longitude) formData.append("longitude", form.longitude);

        if (form.img_proof) formData.append("img_proof", form.img_proof);

        postData("http://localhost:3000/api/complaint/create", formData, token);
    };

    return (
        <div className="min-h-screen bg-[#0a0f1f] text-white">
            <Navbar />

            {/* SUCCESS MODAL */}
            {showSuccess && (
                <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/70 backdrop-blur-sm">
                    <div className="bg-[#1a1f35] rounded-2xl p-6 w-80 text-center border border-green-500/20 shadow-xl">
                        <div className="w-14 h-14 mx-auto rounded-xl bg-green-500/10 flex items-center justify-center">
                            <FaCheckCircle className="text-3xl text-green-400" />
                        </div>
                        <h3 className="mt-3 text-lg font-semibold text-green-400">
                            Complaint Submitted
                        </h3>
                        <p className="text-sm text-gray-400 mt-2">
                            Your issue has been successfully registered.
                        </p>
                    </div>
                </div>
            )}

            {/* ERROR MODAL */}
            {showError && (
                <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/70 backdrop-blur-sm">
                    <div className="bg-[#1a1f35] rounded-2xl p-6 w-80 text-center border border-red-500/20 shadow-xl">
                        <div className="w-14 h-14 mx-auto rounded-xl bg-red-500/10 flex items-center justify-center">
                            <FaTimes className="text-3xl text-red-400" />
                        </div>
                        <h3 className="mt-3 text-lg font-semibold text-red-400">
                            Error
                        </h3>
                        <p className="text-sm text-gray-400 mt-2">
                            {errorMessage}
                        </p>
                        <button
                            onClick={() => setShowError(false)}
                            className="mt-4 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-sm transition"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            <div className="max-w-5xl mx-auto px-4 py-8">
                {/* HEADER */}
                <div className="mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg">
                            <FaExclamationTriangle className="text-white text-xl" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                                Report an Issue
                            </h1>
                            <p className="text-sm text-gray-400 mt-1">
                                Help us improve your community by reporting
                                problems
                            </p>
                        </div>
                    </div>
                </div>

                {!result?.success && (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* TWO COLUMN LAYOUT */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* LEFT (2 columns) */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* BASIC INFO */}
                                <div className="bg-[#14184B]/30 backdrop-blur-sm rounded-xl border border-[#2a3349] p-6">
                                    <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                                        Basic Information
                                    </h2>

                                    <div className="space-y-4">
                                        <input
                                            name="title"
                                            value={form.title}
                                            onChange={handleChange}
                                            placeholder="Enter a descriptive title"
                                            className="w-full bg-[#0c1322] border border-[#2a3349] rounded-lg px-4 py-3 text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500 transition"
                                            required
                                        />

                                        <textarea
                                            name="description"
                                            value={form.description}
                                            onChange={handleChange}
                                            rows={4}
                                            placeholder="Describe the issue in detail..."
                                            className="w-full bg-[#0c1322] border border-[#2a3349] rounded-lg px-4 py-3 text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500 transition resize-none"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* LOCATION */}
                                <div className="bg-[#14184B]/30 backdrop-blur-sm rounded-xl border border-[#2a3349] p-6">
                                    <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                                        Location Details
                                    </h2>

                                    <div className="space-y-4">
                                        <button
                                            type="button"
                                            onClick={getCurrentLocation}
                                            disabled={isGettingLocation}
                                            className="flex items-center gap-3 text-sm bg-[#0c1322] border border-[#2a3349] px-4 py-3 rounded-lg hover:border-blue-500 transition w-full disabled:opacity-50"
                                        >
                                            {isGettingLocation ? (
                                                <>
                                                    <FaSpinner className="animate-spin text-blue-400" />
                                                    <span>
                                                        Getting your location...
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <FaCrosshairs className="text-blue-400" />
                                                    <span>
                                                        Use My Current Location
                                                    </span>
                                                </>
                                            )}
                                        </button>

                                        <input
                                            name="address"
                                            value={form.address}
                                            onChange={handleChange}
                                            placeholder="Enter full address"
                                            className="w-full bg-[#0c1322] border border-[#2a3349] rounded-lg px-4 py-3 text-sm placeholder-gray-600 focus:outline-none focus:border-blue-500 transition"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* RIGHT COLUMN */}
                            <div className="space-y-6">
                                {/* PRIORITY */}
                                <div className="bg-[#14184B]/30 backdrop-blur-sm rounded-xl border border-[#2a3349] p-6">
                                    <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                                        Priority Level
                                    </h2>

                                    <div className="space-y-2">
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
                                                className={`w-full px-4 py-3 rounded-lg text-sm font-medium transition ${
                                                    form.priority === p
                                                        ? p === "Low"
                                                            ? "bg-green-500/20 border border-green-500 text-green-400"
                                                            : p === "Medium"
                                                              ? "bg-yellow-500/20 border border-yellow-500 text-yellow-400"
                                                              : "bg-red-500/20 border border-red-500 text-red-400"
                                                        : "bg-[#0c1322] border border-[#2a3349] text-gray-400 hover:text-white"
                                                }`}
                                            >
                                                {p} Priority
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* IMAGE */}
                                <div className="bg-[#14184B]/30 backdrop-blur-sm rounded-xl border border-[#2a3349] p-6">
                                    <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                                        Image (Optional)
                                    </h2>

                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files[0];

                                            if (!file) return;

                                            // Preview
                                            const previewUrl =
                                                URL.createObjectURL(file);
                                            setImagePreview(previewUrl);

                                            // Store file
                                            setForm((prev) => ({
                                                ...prev,
                                                img_proof: file,
                                            }));
                                        }}
                                        className="w-full bg-[#0c1322] border border-[#2a3349] rounded-lg px-4 py-3 text-sm text-gray-400"
                                    />

                                    {imagePreview && (
                                        <div className="relative mt-4 group">
                                            <img
                                                src={imagePreview}
                                                alt="preview"
                                                className="w-full h-32 object-cover rounded-lg border border-[#2a3349]"
                                                onError={(e) => {
                                                    e.target.src =
                                                        "https://via.placeholder.com/400x200?text=Invalid+Image+URL";
                                                }}
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setForm((p) => ({
                                                        ...p,
                                                        img_proof: "",
                                                    }))
                                                }
                                                className="absolute top-2 right-2 p-1.5 bg-red-500/80 hover:bg-red-500 rounded-lg text-white transition opacity-0 group-hover:opacity-100"
                                            >
                                                <FaTimes className="text-sm" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* CATEGORIES */}
                        <div className="bg-[#14184B]/30 backdrop-blur-sm rounded-xl border border-[#2a3349] p-6">
                            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                                Category{" "}
                                <span className="text-red-400 ml-1">*</span>
                            </h2>

                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                                {categories.map((cat) => (
                                    <button
                                        key={cat.value}
                                        type="button"
                                        onClick={() =>
                                            setForm((p) => ({
                                                ...p,
                                                category: cat.value,
                                            }))
                                        }
                                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                                            form.category === cat.value
                                                ? "bg-blue-500/20 border border-blue-500 text-blue-400"
                                                : "bg-[#0c1322] border border-[#2a3349] text-gray-400 hover:text-white hover:border-gray-500"
                                        }`}
                                    >
                                        <span className="text-lg">
                                            {cat.icon}
                                        </span>
                                        <span className="truncate font-medium">
                                            {cat.value}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* SUBMIT */}
                        <div className="flex justify-center pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-12 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl flex items-center gap-3 transition-all hover:shadow-lg hover:shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <FaSpinner className="animate-spin" />
                                        Submitting Complaint...
                                    </>
                                ) : (
                                    <>
                                        <FaUpload />
                                        Submit Complaint
                                    </>
                                )}
                            </button>
                        </div>

                        {/* DRAFT INDICATOR */}
                        <p className="text-center text-xs text-gray-600">
                            <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></span>
                            Draft saved automatically
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
}

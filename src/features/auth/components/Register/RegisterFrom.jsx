import { useEffect, useState } from "react";
import { FaEnvelope, FaEye, FaLock, FaUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import usePostData from "../../../../hooks/PostData.js";
import InputField from "../../../../components/ui/InputField";

export default function RegisterForm() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const navigate = useNavigate();
    const [showPopup, setShowPopup] = useState(false);
    const { postData, loading, responseError, result } = usePostData();
    const [passwordError, setPasswordError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = () => {
        if (formData.password !== formData.confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }

        setPasswordError(""); // clear previous error

        postData(import.meta.env.VITE_API_BASE_URL + "/auth/register", {
            name: formData.name,
            email: formData.email,
            password: formData.password,
        });
    };
    useEffect(() => {
        if (result) {
            setShowPopup(true);
        }
    }, [result]);

    return (
        <div className="p-10 bg-gradient-to-br from-[#1E1B4B] to-[#4F33B3]">
            <h2 className="text-3xl font-bold text-blue-400 mb-1">Sign Up</h2>
            <div className="w-16 h-1 bg-cyan-400 mb-4"></div>

            <p className="text-gray-300 mb-8">
                Enter Your Correct credentials to access
            </p>

            <div className="space-y-5">
                <InputField
                    icon={<FaUser />}
                    label="UserName"
                    name="name"
                    placeholder="Enter Your username"
                    onChange={handleChange}
                />
                <InputField
                    icon={<FaEnvelope />}
                    label="Email"
                    name="email"
                    placeholder="Enter Your Email"
                    onChange={handleChange}
                />
                <InputField
                    icon={<FaLock />}
                    label="Password"
                    type="password"
                    name="password"
                    placeholder="Enter the Password"
                    onChange={handleChange}
                />
                <InputField
                    icon={<FaEye />}
                    label="Confirm Password"
                    type="password"
                    name="confirmPassword"
                    placeholder="Enter the Confirm Password"
                    onChange={handleChange}
                />
            </div>

            <button
                onClick={handleSubmit}
                disabled={loading}
                className="mt-8 w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 text-white font-semibold"
            >
                {loading ? "Registering..." : "Sign Up"}
            </button>

            {responseError && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50">
                    <div className="bg-[#1B1C4A] border border-red-500/30 rounded-xl p-6 w-80 text-center shadow-xl">
                        <h2 className="text-xl font-semibold text-red-400 mb-3">
                            ❌ Error
                        </h2>

                        <p className="text-gray-300 text-sm mb-5">
                            {responseError}
                        </p>

                        <button
                            onClick={() => window.location.reload()}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm transition w-full"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {showPopup && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50 animate-fadeIn">
                    <div className="bg-[#1B1C4A] border border-white/10 rounded-xl p-6 w-80 text-center shadow-xl transform animate-scaleIn">
                        <h2 className="text-xl font-semibold text-green-400 mb-3">
                            ✅ Registration Successful
                        </h2>

                        <p className="text-gray-300 text-sm mb-5">
                            Your account has been created successfully.
                        </p>

                        <button
                            onClick={() => navigate("/login")}
                            className="bg-gradient-to-r cursor-pointer from-[#0EA5E9] to-[#6D28D9] 
                           hover:opacity-90 text-white px-4 py-2 
                           rounded-lg text-sm transition w-full"
                        >
                            Go to Login
                        </button>
                    </div>
                </div>
            )}

            {passwordError && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50">
                    <div className="bg-[#1B1C4A] border border-red-500/30 rounded-xl p-6 w-80 text-center shadow-xl">
                        <h2 className="text-xl font-semibold text-red-400 mb-3">
                            ❌ Error
                        </h2>

                        <p className="text-gray-300 text-sm mb-5">
                            {passwordError}
                        </p>

                        <button
                            onClick={() => setPasswordError("")}
                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm transition w-full"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            <p className="mt-6 text-center text-gray-300 text-sm">
                Already have an account?{" "}
                <a
                    href="/login"
                    className="text-blue-400 cursor-pointer hover:underline"
                >
                    Sign In
                </a>
            </p>
        </div>
    );
}

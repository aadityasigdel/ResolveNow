import { useEffect, useState } from "react";
import { FaEnvelope, FaEye, FaLock, FaUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import usePostData from "../../../../hooks/PostData.js";
import InputField from "../../../../components/ui/InputField";
import { toast } from "react-hot-toast";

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
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = () => {
        // Client-Side Validation
        if (!formData.name || !formData.email || !formData.password) {
            return toast.error("All fields are required!");
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            return toast.error("Please enter a valid email address!");
        }

        if (formData.password.length < 6) {
            return toast.error("Password must be at least 6 characters long!");
        }

        if (formData.password !== formData.confirmPassword) {
            return toast.error("Passwords do not match!");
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
            toast.success(
                "Registration Successful! Please check your email to verify.",
            );
            setTimeout(() => navigate("/login"), 3000);
        }
    }, [result, navigate]);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError);
        }
    }, [responseError]);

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
                <div className="relative">
                    <InputField
                        icon={<FaLock />}
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Enter the Password"
                        onChange={handleChange}
                    />

                    <span
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-[38px] cursor-pointer text-gray-400 hover:text-white"
                    >
                        {showPassword ? "Hide" : "Show"}
                    </span>
                </div>
                <div className="relative">
                    <InputField
                        icon={<FaEye />}
                        label="Confirm Password"
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        placeholder="Enter the Confirm Password"
                        onChange={handleChange}
                    />

                    <span
                        onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3 top-[38px] cursor-pointer text-gray-400 hover:text-white"
                    >
                        {showConfirmPassword ? "Hide" : "Show"}
                    </span>
                </div>
            </div>

            <button
                onClick={handleSubmit}
                disabled={loading}
                className="mt-8 w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 text-white font-semibold"
            >
                {loading ? "Registering..." : "Sign Up"}
            </button>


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

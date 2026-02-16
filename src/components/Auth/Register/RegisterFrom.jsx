import { useState } from "react";
import { FaEnvelope, FaEye, FaLock, FaUser } from "react-icons/fa";
import InputField from "../../UI/InputField";
import usePostData from "../../../hooks/PostData.js";

export default function RegisterForm() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const { postData, loading, responseError, result } = usePostData();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = () => {
        if (formData.password !== formData.confirmPassword) {
            alert("Passwords do not match");
            return;
        }

        postData("http://localhost:3000/auth/register", {
            name: formData.name,
            email: formData.email,
            password: formData.password,
        });
    };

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
                <p className="mt-4 text-red-400 text-sm text-center">
                    {responseError}
                </p>
            )}

            {result && (
                <p className="mt-4 text-green-400 text-sm text-center">
                    Registration successful!
                </p>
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

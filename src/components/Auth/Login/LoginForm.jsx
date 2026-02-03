import { useState } from "react";
import { FaEnvelope, FaLock } from "react-icons/fa";
import Button from "../../UI/Button";
import Checkbox from "../../UI/Checkbox";
import Divider from "../../UI/Divider";
import InputField from "../../UI/InputField";
import AuthHeader from "./AuthHeader";
import SocialLogin from "./SocialLogin";
import usePostData from "../../../hooks/PostData";

const LoginForm = () => {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const { postData, loading, responseError, result } = usePostData();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        postData("http://localhost:3000/auth/login", formData);
    };

    // When login succeeds
    if (result?.success) {
        localStorage.setItem("token", result.token);
        window.location.href = "/dashboard"; // or home page
    }

    return (
        <div className="w-full max-w-md flex flex-col justify-center items-center mx-auto">
            <AuthHeader
                title="Welcome Back"
                subtitle="Enter your correct credentials to access"
            />

            <form onSubmit={handleSubmit} className="w-full">
                <InputField
                    label="Email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    icon={<FaEnvelope />}
                    onChange={handleChange}
                    required
                />

                <InputField
                    label="Password"
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    icon={<FaLock />}
                    onChange={handleChange}
                    required
                />

                <div className="flex items-center justify-between mb-6 text-sm">
                    <Checkbox label="Remember me" />
                    <a href="#" className="text-blue-400 hover:text-blue-300">
                        Forgot Password?
                    </a>
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    disabled={loading}
                >
                    {loading ? "Signing in..." : "Sign In"}
                </Button>

                {responseError && (
                    <p className="mt-4 text-red-400 text-sm text-center">
                        {responseError}
                    </p>
                )}

                {result && !result.success && (
                    <p className="mt-4 text-red-400 text-sm text-center">
                        Login failed
                    </p>
                )}

                <Divider />
                <SocialLogin />

                <div className="mt-6 text-center text-sm">
                    <p className="text-gray-400">
                        Don't have an account?{" "}
                        <a
                            href="/register"
                            className="text-blue-400 hover:text-blue-300 font-medium"
                        >
                            Sign Up
                        </a>
                    </p>
                </div>
            </form>
        </div>
    );
};

export default LoginForm;

import { lazy, memo, Suspense } from "react";
import { FaCheckCircle, FaShieldAlt } from "react-icons/fa";
import LogImg from "../../../assets/Login/LoginImg.png";
import Navbar from "../../../features/landing/components/Landing/Navbar";
import SEO from "../../../components/common/SEO";

const LoginForm = lazy(
    () => import("../../../features/auth/components/Login/LoginForm"),
);

const FeatureTag = memo(function FeatureTag({ icon: Icon, text, colorClass }) {
    return (
        <div className="flex items-center gap-2">
            <Icon className={`${colorClass} text-lg`} />
            <span className="text-gray-200 font-medium">{text}</span>
        </div>
    );
});

const LoginPage = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0F172A]">
            <SEO 
                title="Login" 
                description="Securely log in to your ResolveNow account to report issues and track resolutions." 
                url="/login"
            />
            {/* Navbar */}
            <Navbar />

            <div className="container mx-auto px-4 py-6 sm:py-8 md:py-12 lg:py-16">
                <div className="flex flex-col lg:flex-row max-w-6xl mx-auto rounded-2xl overflow-hidden shadow-2xl">
                    {/* Left */}
                    <div className="lg:w-1/2 flex flex-col bg-gradient-to-br from-[#1E1B4B] to-[#4F33B3] p-6 sm:p-8 md:p-10">
                        <div className="flex flex-col items-center justify-center h-full gap-6">
                            <img
                                src={LogImg}
                                alt="Secure Login"
                                className="w-full max-w-[380px] h-auto rounded-xl"
                            />

                            <div className="flex gap-6">
                                <FeatureTag
                                    icon={FaCheckCircle}
                                    text="Fast"
                                    colorClass="text-green-500"
                                />
                                <FeatureTag
                                    icon={FaShieldAlt}
                                    text="Secure"
                                    colorClass="text-blue-500"
                                />
                            </div>

                            <h1 className="text-3xl md:text-4xl font-bold text-white text-center">
                                Welcome Back
                            </h1>

                            <h2 className="text-xl md:text-2xl font-bold text-blue-300 text-center">
                                Login to Your Account
                            </h2>
                        </div>
                    </div>

                    {/* Right */}
                    <div className="lg:w-1/2 flex bg-gradient-to-br from-[#1E1B4B] to-[#4F33B3] p-6 sm:p-8 md:p-10">
                        <div className="w-full flex items-center justify-center">
                            <LoginForm />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default memo(LoginPage);

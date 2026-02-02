import { lazy, memo, Suspense } from "react";
import { FaCheckCircle, FaShieldAlt } from "react-icons/fa";
import LogImg from "../../../assets/Login/LoginImg.png";
import Navbar from "../../../components/Landing/Navbar";

const LoginForm = lazy(
    () => import("../../../components/Auth/Login/LoginForm"),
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
            {/* Navbar */}
            <Navbar />

            <div className="container mx-auto px-4 py-6 sm:py-8 md:py-12 lg:py-16">
                <div className="flex flex-col lg:flex-row items-stretch justify-between max-w-6xl mx-auto gap-6 lg:gap-0">
                    {/* Left Side */}
                    <div className="lg:w-1/2 flex flex-col h-full min-h-[420px] bg-gradient-to-br from-[#1E1B4B] to-[#4F33B3] rounded-2xl lg:rounded-l-2xl lg:rounded-r-none p-4 sm:p-6 md:p-8 lg:p-10 order-2 lg:order-1">
                        <div className="flex flex-col items-center lg:items-start gap-6 mb-8">
                            {/* Image */}
                            <div className="flex-shrink-0 w-full flex justify-center lg:justify-center">
                                <img
                                    src={LogImg}
                                    alt="Secure Login Illustration"
                                    width="396"
                                    height="300"
                                    className="w-full max-w-[260px] sm:max-w-[320px] md:max-w-[380px] lg:max-w-[392px] h-auto rounded-xl"
                                    loading="lazy"
                                />
                            </div>

                            {/* Content */}
                            <div className="flex-1 text-center lg:text-left w-full">
                                <div className="flex justify-center lg:justify-around gap-6 mb-6">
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

                                <h1 className="flex text-2x justify-center sm:text-3xl md:text-4xl font-bold text-white mb-4 w-full">
                                    Welcome Back
                                </h1>

                                <h2 className="flex text-lg justify-center sm:text-xl md:text-2xl font-bold text-blue-300 mb-6 w-full">
                                    Login to Your Account
                                </h2>
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Login */}
                    <div className="lg:w-1/2 h-full min-h-[420px] order-1 lg:order-2">
                        <div className="h-full bg-gradient-to-br from-[#1E1B4B] to-[#4F33B3] border border-gray-800 rounded-2xl lg:rounded-r-2xl lg:rounded-l-none p-4 sm:p-6 md:p-8 lg:p-10 shadow-2xl flex items-center backdrop-blur-sm">
                            <div className="w-full items-center ">
                                <Suspense
                                    fallback={
                                        <div className="flex justify-center items-center h-64">
                                            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                                        </div>
                                    }
                                >
                                    <LoginForm />
                                </Suspense>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default memo(LoginPage);

import { lazy, memo, Suspense } from "react";
import { FaEnvelope, FaShieldAlt } from "react-icons/fa";
import LogImg from "../../../assets/Login/LoginImg.png";
import Navbar from "../../../features/landing/components/Landing/Navbar";

// Lazy load the form component
const ForgotPasswordForm = lazy(
    () => import("../../../features/auth/components/Forogtopassword/ForgotpasswordForm"),
);

const ForgotPasswordPage = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0F172A]">
            <Navbar />

            <div className="container mx-auto px-4 py-6 sm:py-8 md:py-12 lg:py-16">
                <div className="flex flex-col lg:flex-row max-w-6xl mx-auto rounded-2xl overflow-hidden shadow-2xl">
                    {/* Left Section - Static Content */}
                    <div className="lg:w-1/2 flex flex-col bg-gradient-to-br from-[#1E1B4B] to-[#4F33B3] p-6 sm:p-8 md:p-10">
                        <div className="flex flex-col items-center justify-center h-full gap-6">
                            <img
                                src={LogImg}
                                alt="Reset Password"
                                className="w-full max-w-[380px] h-auto rounded-xl"
                                loading="lazy"
                            />

                            <div className="flex gap-6">
                                <FeatureTag
                                    icon={FaEnvelope}
                                    text="Email Link"
                                    colorClass="text-green-500"
                                />
                                <FeatureTag
                                    icon={FaShieldAlt}
                                    text="Secure"
                                    colorClass="text-blue-500"
                                />
                            </div>

                            <h1 className="text-3xl md:text-4xl font-bold text-white text-center">
                                Forgot Password?
                            </h1>

                            <h2 className="text-xl md:text-2xl font-bold text-blue-300 text-center">
                                We'll send you a reset link
                            </h2>
                        </div>
                    </div>

                    {/* Right Section - Lazy Loaded Form */}
                    <div className="lg:w-1/2 flex bg-gradient-to-br from-[#1E1B4B] to-[#4F33B3] p-6 sm:p-8 md:p-10">
                        <div className="w-full flex items-center justify-center">
                            <Suspense
                                fallback={
                                    <div className="text-white text-center">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                                        <p>Loading form...</p>
                                    </div>
                                }
                            >
                                <ForgotPasswordForm />
                            </Suspense>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// FeatureTag component (if not imported from elsewhere)
const FeatureTag = ({ icon: Icon, text, colorClass }) => (
    <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
        <Icon className={`${colorClass}`} />
        <span className="text-white text-sm sm:text-base">{text}</span>
    </div>
);

export default memo(ForgotPasswordPage);

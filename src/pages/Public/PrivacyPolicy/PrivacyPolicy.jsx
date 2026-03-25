import React from "react";
import { FaShieldAlt } from "react-icons/fa";
import Navbar from "../../../features/landing/components/Landing/Navbar";
import Footer from "../../../features/landing/components/Landing/Footer";
import SEO from "../../../components/common/SEO";

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0F172A] flex flex-col">
            <SEO 
                title="Privacy Policy" 
                description="Learn about how ResolveNow collects, uses, and protects your data. Your privacy is our priority." 
                url="/privacypolicy"
            />
            <Navbar />
            <main className="flex-grow container mx-auto px-4 py-12 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto bg-[#1E1B4B]/50 backdrop-blur-md shadow-2xl rounded-3xl overflow-hidden border border-gray-700/50">
                    <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 px-8 py-12 text-white border-b border-gray-700/50">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-500/10 rounded-2xl">
                                <FaShieldAlt className="text-4xl text-blue-400" />
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                                    Privacy Policy
                                </h1>
                                <p className="mt-2 text-gray-400 text-sm">Last Updated: March 2026</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="px-8 py-10 space-y-10 text-gray-300">
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center text-sm">1</span>
                                Information We Collect
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                We collect information that you provide directly to us when you create an account, submit a report, or communicate with us. This may include:
                            </p>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                                {[
                                    "Name and email address",
                                    "Profile information and photos",
                                    "Location data related to reports",
                                    "Content of complaints and comments"
                                ].map((item, index) => (
                                    <li key={index} className="flex items-center gap-2 bg-gray-800/30 p-3 rounded-xl border border-gray-700/30">
                                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                        <span className="text-sm">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-sm">2</span>
                                How We Use Your Information
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                We use the information we collect to:
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[
                                    { title: "Service Delivery", desc: "Provide, maintain, and improve our services." },
                                    { title: "Report Processing", desc: "Display reports to relevant organizations." },
                                    { title: "Communication", desc: "Update you about your account and activity." },
                                    { title: "Security", desc: "Protect the safety and security of our platform." }
                                ].map((item, index) => (
                                    <div key={index} className="bg-gray-800/20 p-4 rounded-xl border border-gray-700/30">
                                        <h3 className="text-sm font-semibold text-white mb-1">{item.title}</h3>
                                        <p className="text-xs text-gray-500">{item.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center text-sm">3</span>
                                Information Sharing
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                We share your reports with relevant public organizations to facilitate resolution. We do not sell your personal information to third parties. We may disclose information if required by law or to protect our rights.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-teal-500/10 text-teal-400 flex items-center justify-center text-sm">4</span>
                                Data Security
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                We take reasonable measures to protect your personal information from unauthorized access, loss, or misuse. However, no security system is impenetrable, and we cannot guarantee the absolute security of your data.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center text-sm">5</span>
                                Your Choices
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                You can access and update your account information through your profile settings. You may also request the deletion of your account and personal data, subject to certain legal requirements.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-gray-500/10 text-gray-400 flex items-center justify-center text-sm">6</span>
                                Changes to This Policy
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                We may update this Privacy Policy from time to time. We will notify you of any significant changes by posting the new policy on our platform.
                            </p>
                        </section>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default PrivacyPolicy;

import React from "react";
import { FaShieldAlt } from "react-icons/fa";


const PrivacyPolicy = () => {
    return (
        <div className="app-shell flex flex-col">
            <main className="flex-grow container mx-auto px-4 py-12 sm:px-6 lg:px-8">
                <div className="page-container--narrow p-0 panel rounded-3xl">
                    <div className="bg-recessed px-8 py-12 border-b border-border">
                        <div className="flex items-center gap-4">
                            <div className="icon-badge w-16 h-16 rounded-2xl">
                                <FaShieldAlt className="text-3xl" />
                            </div>
                            <div>
                                <h1 className="page-title">
                                    Privacy Policy
                                </h1>
                                <p className="meta-text mt-2 text-sm">Last Updated: March 2026</p>
                            </div>
                        </div>
                    </div>

                    <div className="px-8 py-10 space-y-10 text-secondary">
                        <section className="space-y-4">
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">1</span>
                                Information We Collect
                            </h2>
                            <p className="leading-relaxed text-secondary">
                                We collect information that you provide directly to us when you create an account, submit a report, or communicate with us. This may include:
                            </p>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                                {[
                                    "Name and email address",
                                    "Profile information and photos",
                                    "Location data related to reports",
                                    "Content of complaints and comments"
                                ].map((item, index) => (
                                    <li key={index} className="inset-box flex items-center gap-2 p-3 rounded-xl">
                                        <div className="w-1.5 h-1.5 rounded-full bg-accent"></div>
                                        <span className="text-sm">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section className="space-y-4">
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">2</span>
                                How We Use Your Information
                            </h2>
                            <p className="leading-relaxed text-secondary">
                                We use the information we collect to:
                            </p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[
                                    { title: "Service Delivery", desc: "Provide, maintain, and improve our services." },
                                    { title: "Report Processing", desc: "Display reports to relevant organizations." },
                                    { title: "Communication", desc: "Update you about your account and activity." },
                                    { title: "Security", desc: "Protect the safety and security of our platform." }
                                ].map((item, index) => (
                                    <div key={index} className="inset-box p-4 rounded-xl">
                                        <h3 className="text-sm font-semibold text-primary mb-1">{item.title}</h3>
                                        <p className="meta-text">{item.desc}</p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="space-y-4">
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">3</span>
                                Information Sharing
                            </h2>
                            <p className="leading-relaxed text-secondary">
                                We share your reports with relevant public organizations to facilitate resolution. We do not sell your personal information to third parties. We may disclose information if required by law or to protect our rights.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">4</span>
                                Data Security
                            </h2>
                            <p className="leading-relaxed text-secondary">
                                We take reasonable measures to protect your personal information from unauthorized access, loss, or misuse. However, no security system is impenetrable, and we cannot guarantee the absolute security of your data.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">5</span>
                                Your Choices
                            </h2>
                            <p className="leading-relaxed text-secondary">
                                You can access and update your account information through your profile settings. You may also request the deletion of your account and personal data, subject to certain legal requirements.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">6</span>
                                Changes to This Policy
                            </h2>
                            <p className="leading-relaxed text-secondary">
                                We may update this Privacy Policy from time to time. We will notify you of any significant changes by posting the new policy on our platform.
                            </p>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PrivacyPolicy;

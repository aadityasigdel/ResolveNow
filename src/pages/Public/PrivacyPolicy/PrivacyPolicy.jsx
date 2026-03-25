import React from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaShieldAlt } from "react-icons/fa";

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-white shadow-xl rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-teal-600 to-blue-700 px-8 py-10 text-white relative">
                    <Link
                        to="/"
                        className="absolute top-6 left-6 flex items-center gap-2 text-teal-100 hover:text-white transition-colors"
                    >
                        <FaArrowLeft />
                        <span>Back to Home</span>
                    </Link>
                    <div className="flex items-center gap-3 mt-8">
                        <FaShieldAlt className="text-3xl" />
                        <h1 className="text-3xl font-bold">Privacy Policy</h1>
                    </div>
                    <p className="mt-2 text-teal-100">Last Updated: March 2026</p>
                </div>
                
                <div className="px-8 py-10 space-y-8 text-gray-700">
                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">1. Information We Collect</h2>
                        <p className="leading-relaxed">
                            We collect information that you provide directly to us when you create an account, submit a report, or communicate with us. This may include:
                        </p>
                        <ul className="list-disc ml-6 mt-3 space-y-2 text-gray-600">
                            <li>Name and email address.</li>
                            <li>Profile information and photos.</li>
                            <li>Location data related to reports.</li>
                            <li>Content of complaints and comments.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">2. How We Use Your Information</h2>
                        <p className="leading-relaxed">
                            We use the information we collect to:
                        </p>
                        <ul className="list-disc ml-6 mt-3 space-y-2 text-gray-600">
                            <li>Provide, maintain, and improve our services.</li>
                            <li>Process and display reports to relevant organizations.</li>
                            <li>Communicate with you about your account and updates.</li>
                            <li>Protect the safety and security of our users and platform.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">3. Information Sharing</h2>
                        <p className="leading-relaxed">
                            We share your reports with relevant public organizations to facilitate resolution. We do not sell your personal information to third parties. We may disclose information if required by law or to protect our rights.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">4. Data Security</h2>
                        <p className="leading-relaxed">
                            We take reasonable measures to protect your personal information from unauthorized access, loss, or misuse. However, no security system is impenetrable, and we cannot guarantee the absolute security of your data.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">5. Your Choices</h2>
                        <p className="leading-relaxed">
                            You can access and update your account information through your profile settings. You may also request the deletion of your account and personal data, subject to certain legal requirements.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">6. Changes to This Policy</h2>
                        <p className="leading-relaxed">
                            We may update this Privacy Policy from time to time. We will notify you of any significant changes by posting the new policy on our platform.
                        </p>
                    </section>

                    <div className="pt-8 border-t border-gray-100 flex justify-between items-center text-sm text-gray-500">
                        <p>© 2026 ResolveNow. All rights reserved.</p>
                        <Link to="/terms-of-service" className="text-teal-600 hover:underline">
                            View Terms of Service
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;

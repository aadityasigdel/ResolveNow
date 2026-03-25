import React from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

const TermsOfService = () => {
    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto bg-white shadow-xl rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-10 text-white relative">
                    <Link
                        to="/"
                        className="absolute top-6 left-6 flex items-center gap-2 text-blue-100 hover:text-white transition-colors"
                    >
                        <FaArrowLeft />
                        <span>Back to Home</span>
                    </Link>
                    <h1 className="text-3xl font-bold mt-8">Terms of Service</h1>
                    <p className="mt-2 text-blue-100">Last Updated: March 2026</p>
                </div>
                
                <div className="px-8 py-10 space-y-8 text-gray-700">
                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">1. Acceptance of Terms</h2>
                        <p className="leading-relaxed">
                            Welcome to ResolveNow. By accessing or using our platform, you agree to be bound by these Terms of Service. If you do not agree to all of these terms, do not use our services. ResolveNow provides a platform for citizens to report concerns and for organizations to address them.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">2. User Accounts</h2>
                        <p className="leading-relaxed">
                            You are responsible for maintaining the confidentiality of your account information and for all activities that occur under your account. You must provide accurate and complete information when creating an account. ResolveNow reserves the right to suspend or terminate accounts that provide false information or violate our community standards.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">3. User Conduct</h2>
                        <p className="leading-relaxed">
                            Users agree to use ResolveNow for lawful purposes only. Prohibited conduct includes, but is not limited to:
                        </p>
                        <ul className="list-disc ml-6 mt-3 space-y-2 text-gray-600">
                            <li>Posting false or misleading reports.</li>
                            <li>Harassing, threatening, or defaming other users.</li>
                            <li>Attempting to gain unauthorized access to our systems.</li>
                            <li>Uploading malicious software or code.</li>
                            <li>Impersonating any person or entity.</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">4. Content Ownership</h2>
                        <p className="leading-relaxed">
                            You retain ownership of any content you post on ResolveNow. However, by posting content, you grant ResolveNow a non-exclusive, worldwide, royalty-free license to use, copy, and display that content in connection with our services.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">5. Privacy</h2>
                        <p className="leading-relaxed">
                            Your use of ResolveNow is also governed by our Privacy Policy. Please review it to understand our practices regarding your personal data.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-bold text-gray-900 mb-4 border-b pb-2">6. Limitation of Liability</h2>
                        <p className="leading-relaxed">
                            ResolveNow is provided "as is" without any warranties. We are not liable for any damages resulting from your use of the platform or any information provided through our services.
                        </p>
                    </section>

                    <div className="pt-8 border-t border-gray-100 flex justify-between items-center text-sm text-gray-500">
                        <p>© 2026 ResolveNow. All rights reserved.</p>
                        <Link to="/privacy-policy" className="text-blue-600 hover:underline">
                            View Privacy Policy
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;

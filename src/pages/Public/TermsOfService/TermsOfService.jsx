import React from "react";
import { FaFileContract } from "react-icons/fa";
import Navbar from "../../../features/landing/components/Landing/Navbar";
import Footer from "../../../features/landing/components/Landing/Footer";

const TermsOfService = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0F172A] flex flex-col">
            <Navbar />
            <main className="flex-grow container mx-auto px-4 py-12 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto bg-[#1E1B4B]/50 backdrop-blur-md shadow-2xl rounded-3xl overflow-hidden border border-gray-700/50">
                    <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 px-8 py-12 text-white border-b border-gray-700/50">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-500/10 rounded-2xl">
                                <FaFileContract className="text-4xl text-blue-400" />
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
                                    Terms of Service
                                </h1>
                                <p className="mt-2 text-gray-400 text-sm">
                                    Last Updated: 25th March 2026
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="px-8 py-10 space-y-10 text-gray-300">
                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center text-sm">
                                    1
                                </span>
                                Acceptance of Terms
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                Welcome to ResolveNow. By accessing or using our
                                platform, you agree to be bound by these Terms
                                of Service. If you do not agree to all of these
                                terms, do not use our services. ResolveNow
                                provides a platform for citizens to report
                                concerns and for organizations to address them.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-sm">
                                    2
                                </span>
                                User Accounts
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                You are responsible for maintaining the
                                confidentiality of your account information and
                                for all activities that occur under your
                                account. You must provide accurate and complete
                                information when creating an account. ResolveNow
                                reserves the right to suspend or terminate
                                accounts that provide false information or
                                violate our community standards.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center text-sm">
                                    3
                                </span>
                                User Conduct
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                Users agree to use ResolveNow for lawful
                                purposes only. Prohibited conduct includes, but
                                is not limited to:
                            </p>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                                {[
                                    "Posting false or misleading reports",
                                    "Harassing or defaming other users",
                                    "Unauthorized access to systems",
                                    "Uploading malicious software",
                                    "Impersonating any person or entity",
                                ].map((item, index) => (
                                    <li
                                        key={index}
                                        className="flex items-center gap-2 bg-gray-800/30 p-3 rounded-xl border border-gray-700/30"
                                    >
                                        <div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>
                                        <span className="text-sm">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-teal-500/10 text-teal-400 flex items-center justify-center text-sm">
                                    4
                                </span>
                                Content Ownership
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                You retain ownership of any content you post on
                                ResolveNow. However, by posting content, you
                                grant ResolveNow a non-exclusive, worldwide,
                                royalty-free license to use, copy, and display
                                that content in connection with our services.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center text-sm">
                                    5
                                </span>
                                Privacy
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                Your use of ResolveNow is also governed by our
                                Privacy Policy. Please review it to understand
                                our practices regarding your personal data.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                                <span className="w-8 h-8 rounded-full bg-gray-500/10 text-gray-400 flex items-center justify-center text-sm">
                                    6
                                </span>
                                Limitation of Liability
                            </h2>
                            <p className="leading-relaxed text-gray-400">
                                ResolveNow is provided "as is" without any
                                warranties. We are not liable for any damages
                                resulting from your use of the platform or any
                                information provided through our services.
                            </p>
                        </section>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default TermsOfService;

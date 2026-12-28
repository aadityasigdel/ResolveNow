import React from "react";
import { FaFileContract } from "react-icons/fa";

const TermsOfService = () => {
    return (
        <div className="app-shell flex flex-col">
            <main className="flex-grow container mx-auto px-4 py-12 sm:px-6 lg:px-8">
                <div className="page-container--narrow p-0 panel rounded-3xl">
                    <div className="bg-recessed px-8 py-12 border-b border-border">
                        <div className="flex items-center gap-4">
                            <div className="icon-badge w-16 h-16 rounded-2xl">
                                <FaFileContract className="text-3xl" />
                            </div>
                            <div>
                                <h1 className="page-title">
                                    Terms of Service
                                </h1>
                                <p className="meta-text mt-2 text-sm">
                                    Last Updated: 25th March 2026
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="px-8 py-10 space-y-10 text-secondary">
                        <section className="space-y-4">
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">
                                    1
                                </span>
                                Acceptance of Terms
                            </h2>
                            <p className="leading-relaxed text-secondary">
                                Welcome to ResolveNow. By accessing or using our
                                platform, you agree to be bound by these Terms
                                of Service. If you do not agree to all of these
                                terms, do not use our services. ResolveNow
                                provides a platform for citizens to report
                                concerns and for organizations to address them.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">
                                    2
                                </span>
                                User Accounts
                            </h2>
                            <p className="leading-relaxed text-secondary">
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
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">
                                    3
                                </span>
                                User Conduct
                            </h2>
                            <p className="leading-relaxed text-secondary">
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
                                        className="inset-box flex items-center gap-2 p-3 rounded-xl"
                                    >
                                        <div className="w-1.5 h-1.5 rounded-full bg-accent"></div>
                                        <span className="text-sm">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <section className="space-y-4">
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">
                                    4
                                </span>
                                Content Ownership
                            </h2>
                            <p className="leading-relaxed text-secondary">
                                You retain ownership of any content you post on
                                ResolveNow. However, by posting content, you
                                grant ResolveNow a non-exclusive, worldwide,
                                royalty-free license to use, copy, and display
                                that content in connection with our services.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">
                                    5
                                </span>
                                Privacy
                            </h2>
                            <p className="leading-relaxed text-secondary">
                                Your use of ResolveNow is also governed by our
                                Privacy Policy. Please review it to understand
                                our practices regarding your personal data.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="section-title text-xl flex items-center gap-2 mb-0">
                                <span className="w-8 h-8 rounded-full bg-status-info text-status-info-text flex items-center justify-center text-sm">
                                    6
                                </span>
                                Limitation of Liability
                            </h2>
                            <p className="leading-relaxed text-secondary">
                                ResolveNow is provided "as is" without any
                                warranties. We are not liable for any damages
                                resulting from your use of the platform or any
                                information provided through our services.
                            </p>
                        </section>
                    </div>
                </div>
            </main>

        </div>
    );
};

export default TermsOfService;

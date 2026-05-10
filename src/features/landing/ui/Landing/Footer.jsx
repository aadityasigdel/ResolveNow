import { useState } from "react";
import { FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";
import { FaGithub, FaXmark } from "react-icons/fa6";
import PrivacyPolicy from "../../pages/PrivacyPolicy";
import TermsService from "../../pages/TermsOfService";
import LogoImg from "/Image/Logo.png";

const Footer = () => {
    const currentYear = new Date().getFullYear();

    const [activeModal, setActiveModal] = useState(null);

    return (
        <footer className="bg-gray-900 border-t border-gray-800">
            <div className="grid md:grid-cols-3 gap-8 px-6 md:px-10 py-12">
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <img
                            src={LogoImg}
                            className="w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600"
                        />
                        <span className="font-bold text-xl text-white">
                            ResolveNow
                        </span>
                    </div>
                    <p className="text-gray-400 text-sm leading-relaxed">
                        Empowering every citizen's voice by promoting
                        transparency, awareness, and timely resolution of
                        social, political, and community issues.
                    </p>
                </div>

                <div>
                    <h4 className="font-semibold mb-4 text-lg text-white">
                        Our Policy
                    </h4>

                    <div className="space-y-3">
                        <button
                            onClick={() => setActiveModal("privacy")}
                            className="text-gray-300 hover:text-blue-400 transition-colors block"
                        >
                            Privacy Policy
                        </button>

                        <button
                            onClick={() => setActiveModal("terms")}
                            className="text-gray-300 hover:text-blue-400 transition-colors block"
                        >
                            Terms of Service
                        </button>
                    </div>
                </div>

                <div>
                    <h4 className="font-semibold mb-4 text-lg text-white">
                        Contact
                    </h4>
                    <div className="space-y-3">
                        <a
                            href="mailto:Audityastgde@gmail.com"
                            className="text-gray-300 hover:text-blue-400 transition-colors block"
                        >
                            Aadityasigdel953@gmail.com
                        </a>
                        <a
                            href="#"
                            className="text-gray-300 hover:text-blue-400 transition-colors block"
                        >
                            9815874706
                        </a>
                    </div>
                    <div className="mt-6 flex gap-4">
                        <a
                            href="https://github.com/aadityasigdel"
                            className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-blue-600 flex items-center justify-center text-gray-300 hover:text-white transition-all"
                        >
                            <FaGithub />
                        </a>
                        <a
                            href="https://www.facebook.com/aditya.sigdel.418638/"
                            className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-blue-600 flex items-center justify-center text-gray-300 hover:text-white transition-all"
                        >
                            <FaFacebook />
                        </a>
                        <a
                            href="https://www.instagram.com/adityasigdel/"
                            className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-pink-600 flex items-center justify-center text-gray-300 hover:text-white transition-all"
                        >
                            <FaInstagram />
                        </a>
                        <a
                            href="https://www.linkedin.com/in/aaditya-sigdel-902539284/"
                            className="w-10 h-10 rounded-lg bg-gray-800 hover:bg-blue-700 flex items-center justify-center text-gray-300 hover:text-white transition-all"
                        >
                            <FaLinkedin />
                        </a>
                    </div>
                </div>
            </div>

            <div className="border-t border-gray-800 py-6 px-6 md:px-10">
                <p className="text-gray-500 text-center text-sm">
                    © {currentYear} ResolveNow. All rights reserved. Making
                    society more transparent, one complaint at a time.
                </p>
            </div>
            {activeModal && (
                <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl">
                        {/* Close Button */}
                        <button
                            onClick={() => setActiveModal(null)}
                            className="fixed top-6 right-6 z-50 w-11 h-11 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow-lg transition-all"
                        >
                            <FaXmark size={22} />
                        </button>

                        {/* Render Existing Pages */}
                        {activeModal === "privacy" && <PrivacyPolicy />}
                        {activeModal === "terms" && <TermsService />}
                    </div>
                </div>
            )}
        </footer>
    );
};

export default Footer;

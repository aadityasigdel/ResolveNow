import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { FaEnvelope, FaFile, FaPhone, FaSpinner, FaTimes } from "react-icons/fa";
import { useSelector } from "react-redux";
import Navbar from "../../components/layout/Navbar";
import usePostData from "../../hooks/PostData";

export default function Support() {
    const token = useSelector((state) => state.auth.token);
    const user = useSelector((state) => state.auth.user);
    
    const { postData, loading: sending, responseError, result } = usePostData();
    
    const [formData, setFormData] = useState({
        name: user?.name || "",
        email: user?.email || "",
        subject: "",
        message: "",
    });
    
    const [attachedFile, setAttachedFile] = useState(null);
    const [filePreview, setFilePreview] = useState(null);
    const fileInputRef = useRef(null);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            toast.error("File size must be less than 5MB");
            return;
        }

        setAttachedFile(file);
        setFilePreview({
            name: file.name,
            size: (file.size / 1024).toFixed(2),
            type: file.type
        });
    };

    const handleRemoveFile = () => {
        setAttachedFile(null);
        setFilePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleFileInputClick = () => {
        fileInputRef.current?.click();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.subject.trim()) {
            toast.error("Please enter a subject");
            return;
        }

        if (!formData.message.trim()) {
            toast.error("Please enter your message");
            return;
        }

        try {
            const formDataToSend = new FormData();
            formDataToSend.append("name", formData.name);
            formDataToSend.append("email", formData.email);
            formDataToSend.append("subject", formData.subject);
            formDataToSend.append("message", formData.message);
            
            if (attachedFile) {
                formDataToSend.append("attachment", attachedFile);
            }

            await postData(
                `${import.meta.env.VITE_API_BASE_URL}/api/support/send`,
                formDataToSend,
                token
            );
        } catch (error) {
            console.error("Error submitting support request:", error);
        }
    };

    useEffect(() => {
        if (result?.success) {
            toast.success("Support request sent successfully! We'll get back to you soon.");
            setFormData({
                name: user?.name || "",
                email: user?.email || "",
                subject: "",
                message: "",
            });
            handleRemoveFile();
        }
    }, [result]);

    useEffect(() => {
        if (responseError) {
            toast.error(responseError || "Failed to send support request");
        }
    }, [responseError]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0F172A] to-[#0B1120] text-white">
            <Navbar />

            <div className="max-w-4xl mx-auto px-4 md:px-6 py-12">
                {/* Header Section */}
                <div className="mb-12 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        Support Center
                    </h1>
                    <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                        Have a question or issue? We're here to help. Send us a message and we'll respond as soon as possible.
                    </p>
                </div>

                {/* Contact Info Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    {/* Email Card */}
                    <div className="bg-[#14184B]/50 backdrop-blur-sm rounded-xl border border-white/10 p-6 text-center hover:border-blue-500/30 transition-all">
                        <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FaEnvelope className="text-blue-400 text-xl" />
                        </div>
                        <h3 className="font-semibold mb-2">Email</h3>
                        <p className="text-gray-400 text-sm break-all">
                            aadityasigdel953@gmail.com
                        </p>
                    </div>

                    {/* Response Time Card */}
                    <div className="bg-[#14184B]/50 backdrop-blur-sm rounded-xl border border-white/10 p-6 text-center hover:border-purple-500/30 transition-all">
                        <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FaPhone className="text-purple-400 text-xl" />
                        </div>
                        <h3 className="font-semibold mb-2">Response Time</h3>
                        <p className="text-gray-400 text-sm">
                            24 hours
                        </p>
                    </div>

                    {/* Status Card */}
                    <div className="bg-[#14184B]/50 backdrop-blur-sm rounded-xl border border-white/10 p-6 text-center hover:border-green-500/30 transition-all">
                        <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                        </div>
                        <h3 className="font-semibold mb-2">Status</h3>
                        <p className="text-gray-400 text-sm">
                            Online & Available
                        </p>
                    </div>
                </div>

                {/* Support Form */}
                <div className="bg-[#14184B]/60 backdrop-blur-md rounded-2xl border border-white/10 p-8 md:p-10">
                    <h2 className="text-2xl font-bold mb-8">Send us a Message</h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Name & Email Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-2 text-gray-300">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Your name"
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-500 transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2 text-gray-300">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="your.email@example.com"
                                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-500 transition-all"
                                />
                            </div>
                        </div>

                        {/* Subject */}
                        <div>
                            <label className="block text-sm font-medium mb-2 text-gray-300">
                                Subject <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="text"
                                name="subject"
                                value={formData.subject}
                                onChange={handleInputChange}
                                placeholder="What is this about?"
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-500 transition-all"
                            />
                        </div>

                        {/* Message */}
                        <div>
                            <label className="block text-sm font-medium mb-2 text-gray-300">
                                Message <span className="text-red-400">*</span>
                            </label>
                            <textarea
                                name="message"
                                value={formData.message}
                                onChange={handleInputChange}
                                placeholder="Please describe your issue or question in detail..."
                                rows={6}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-gray-500 resize-none transition-all"
                            />
                        </div>

                        {/* File Upload */}
                        <div>
                            <label className="block text-sm font-medium mb-2 text-gray-300">
                                Attach File (Optional)
                            </label>

                            {!filePreview ? (
                                <button
                                    type="button"
                                    onClick={handleFileInputClick}
                                    className="w-full px-4 py-6 border-2 border-dashed border-white/20 rounded-lg hover:border-blue-500/50 hover:bg-blue-500/5 transition-all duration-200 flex items-center justify-center gap-3 text-gray-300 hover:text-white"
                                >
                                    <FaFile className="text-xl" />
                                    <div className="text-left">
                                        <p className="font-medium">Click to upload or drag and drop</p>
                                        <p className="text-xs text-gray-400">PNG, JPG, PDF, ZIP up to 5MB</p>
                                    </div>
                                </button>
                            ) : (
                                <div className="flex items-center justify-between px-4 py-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <FaFile className="text-blue-400 text-xl" />
                                        <div>
                                            <p className="font-medium text-white">{filePreview.name}</p>
                                            <p className="text-xs text-gray-400">{filePreview.size} KB</p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleRemoveFile}
                                        className="p-2 hover:bg-red-500/20 rounded-lg transition-colors text-red-400 hover:text-red-300"
                                    >
                                        <FaTimes />
                                    </button>
                                </div>
                            )}

                            <input
                                ref={fileInputRef}
                                type="file"
                                onChange={handleFileSelect}
                                className="hidden"
                                accept=".png,.jpg,.jpeg,.pdf,.zip,.doc,.docx"
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={sending}
                                className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:from-blue-800 disabled:to-purple-800 disabled:opacity-50 text-white font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:cursor-not-allowed"
                            >
                                {sending ? (
                                    <>
                                        <FaSpinner className="animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <FaEnvelope />
                                        Send Message
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* FAQ Section */}
                <div className="mt-16">
                    <h2 className="text-2xl font-bold mb-8 text-center">Frequently Asked Questions</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[
                            {
                                q: "How quickly will I get a response?",
                                a: "We typically respond to support requests within 24 hours during business days."
                            },
                            {
                                q: "What file types can I upload?",
                                a: "You can upload PNG, JPG, PDF, ZIP, DOC, and DOCX files up to 5MB each."
                            },
                            {
                                q: "Can I track my support request?",
                                a: "You'll receive an email confirmation with your request ID that you can use to track progress."
                            },
                            {
                                q: "Is there a phone support option?",
                                a: "Currently, we support email-based queries. For urgent issues, please mark them as 'Priority' in your message."
                            }
                        ].map((faq, idx) => (
                            <div key={idx} className="bg-[#14184B]/30 backdrop-blur-sm rounded-xl border border-white/5 p-6 hover:border-white/10 transition-all">
                                <h3 className="font-semibold text-blue-300 mb-2">{faq.q}</h3>
                                <p className="text-gray-400 text-sm">{faq.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

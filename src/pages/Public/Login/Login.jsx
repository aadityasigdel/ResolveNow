import LoginForm from "../../../components/Auth/Login/LoginForm";
import Navbar from "../../../components/Landing/Navbar";

const LoginPage = () => {
    return (
        <div className="min-h-screen bg-[#0F172A]">
            {/* Navbar */}
            <Navbar />

            <div className="container mx-auto px-4 py-16">
                <div className="flex flex-col lg:flex-row items-stretch justify-between max-w-6xl mx-auto">
                    {/* Left Side - Welcome Text */}
                    <div
                        className="lg:w-1/2 bg-gradient-to-r from-[#1E1B4B] to-[#4F33B3] 
    rounded-l-2xl p-10"
                    >
                        <div className="mb-8 ">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-12 h-12 rounded-xl  flex items-center justify-center">
                                    <span className="text-white font-bold text-xl">
                                        RN
                                    </span>
                                </div>
                                <h1 className="text-4xl font-bold text-white">
                                    Logo Name
                                </h1>
                            </div>

                            <div className="flex items-center gap-8 mb-12">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                    <span className="text-gray-300 font-medium">
                                        Fast
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                    <span className="text-gray-300 font-medium">
                                        Secure
                                    </span>
                                </div>
                            </div>

                            <h2 className="text-3xl font-bold text-white mb-6">
                                Login
                            </h2>
                        </div>

                        <p className="text-gray-400 text-lg leading-relaxed">
                            It was popularised in the 1960s with the release of
                            Letraset sheets containing Lorem Ipsum passages, and
                            more recently with desktop publishing software like
                            Aldus PageMaker including versions of Lorem Ipsum.
                        </p>
                    </div>

                    {/* Right Side - Login Form */}
                    <div className="lg:w-1/2">
                        <div className="bg-gradient-to-r from-[#1E1B4B] to-[#4F33B3] backdrop-blur-sm border border-gray-800 rounded-r-2xl p-8 shadow-2xl">
                            <LoginForm />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;

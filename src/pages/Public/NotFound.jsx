import { useNavigate } from "react-router-dom";
import { FaHome, FaExclamationTriangle } from "react-icons/fa";

export default function NotFound() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#0B1026] via-[#0f142e] to-[#070a1a] flex flex-col justify-center items-center px-4 text-center">
            
            {/* Animated SVG/Icon */}
            <div className="relative mb-8">
                <div className="absolute inset-0 bg-purple-500 blur-[80px] opacity-20 rounded-full"></div>
                <FaExclamationTriangle className="text-8xl text-purple-400 relative z-10 animate-bounce" />
            </div>

            <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-4 tracking-tighter">
                404
            </h1>
            
            <h2 className="text-2xl font-bold text-white mb-6">
                Page Not Found
            </h2>
            
            <p className="text-gray-400 max-w-lg mb-10 text-lg">
                The page you are looking for doesn't exist or has been moved. Let's get you back on track.
            </p>

            <button
                onClick={() => navigate("/")}
                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9] rounded-full text-white font-bold transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(14,165,233,0.4)]"
            >
                <FaHome className="text-xl" />
                Go Back Home
            </button>
            
        </div>
    );
}

import { useNavigate } from "react-router-dom";
import { FaHome, FaExclamationTriangle } from "react-icons/fa";

export default function NotFound() {
    const navigate = useNavigate();

    return (
        <div className="app-shell flex flex-col justify-center items-center px-4 text-center">
            <div className="relative mb-8">
                <FaExclamationTriangle className="text-8xl text-accent relative z-10 animate-bounce" />
            </div>

            <h1 className="font-display text-6xl font-black text-primary mb-4 tracking-tighter">
                404
            </h1>

            <h2 className="section-title text-2xl mb-6">
                Page Not Found
            </h2>

            <p className="text-secondary max-w-lg mb-10 text-lg">
                The page you are looking for doesn't exist or has been moved. Let's get you back on track.
            </p>

            <button
                onClick={() => navigate("/")}
                className="btn btn-primary btn-pill px-8 py-3 font-bold transition-transform hover:scale-105"
            >
                <FaHome className="text-xl" />
                Go Back Home
            </button>
        </div>
    );
}

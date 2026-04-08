import RegImg from "../../../../assets/Register/RegisterImg.png";
import { FaBolt, FaLock } from "react-icons/fa";

export default function WelcomePanel() {
    return (
        <div className="hidden lg:flex flex-col items-center justify-center p-10 text-center text-white bg-gradient-to-br from-[#1E1B4B] to-[#4F33B3]">
            <h2 className="text-4xl font-bold mb-3">
                Welcome <span className="text-yellow-400">To</span>{" "}
                <span className="text-blue-400">ResolveNow</span>
            </h2>

            <div className="w-20 h-1 bg-cyan-400 mb-4"></div>

            <p className="text-gray-300 max-w-md mb-8 text-lg">
                Join ResolveNow. Start your journey
            </p>

            <img src={RegImg} alt="Support" className="w-80 mb-10" />

            <div className="flex gap-16 text-lg font-medium">
                <div className="flex items-center gap-2">
                    <FaBolt className="text-yellow-400 text-xl" />
                    <span>Fast</span>
                </div>

                <div className="flex items-center gap-2">
                    <FaLock className="text-green-400 text-xl" />
                    <span>Secure</span>
                </div>
            </div>
        </div>
    );
}

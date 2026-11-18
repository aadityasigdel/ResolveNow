import RegImg from "../../../../assets/Register/RegisterImg.png";
import { FaBolt, FaLock } from "react-icons/fa";

export default function WelcomePanel() {
    return (
        <div className="hidden lg:flex flex-col items-center justify-center p-10 text-center bg-ink text-paper">
            <h2 className="font-display text-4xl font-semibold mb-3">
                Welcome <span className="text-rust">To</span>{" "}
                <span className="text-rust">ResolveNow</span>
            </h2>

            <div className="w-20 h-1 bg-rust mb-4 rounded-full"></div>

            <p className="font-ui text-paper-soft max-w-md mb-8 text-lg">
                Join ResolveNow. Start your journey
            </p>

            <img src={RegImg} alt="Support" className="w-80 mb-10" />

            <div className="flex gap-16 text-lg font-ui font-medium">
                <div className="flex items-center gap-2">
                    <FaBolt className="text-rust text-xl" />
                    <span>Fast</span>
                </div>

                <div className="flex items-center gap-2">
                    <FaLock className="text-moss text-xl" />
                    <span>Secure</span>
                </div>
            </div>
        </div>
    );
}

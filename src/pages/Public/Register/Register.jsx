import SignUpForm from "../../../features/auth/components/Register/RegisterFrom";
import WelcomePanel from "../../../features/auth/components/Register/Welcome";
import Navbar from "../../../features/landing/components/Landing/Navbar";

export default function Register() {
    return (
        <div className="">

            <Navbar />
            <div className="h-screen flex items-center justify-center bg-[#0B1023] px-4">
                <div className="w-full max-w-6xl bg-gradient-to-br from-[#2B1F62] to-[#4F33B3] rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-2">
                    <SignUpForm />
                    <WelcomePanel />
                </div>
            </div>
        </div>
    );
}


import SignUpForm from "../ui/Register/RegisterFrom";
import WelcomePanel from "../ui/Register/Welcome";
import Navbar from "../../landing/ui/Landing/Navbar";

export default function Register() {
    return (
        <div className="min-h-screen bg-paper">

            <Navbar />
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-paper px-4 py-6 sm:py-8">
                <div className="w-full max-w-6xl bg-surface rounded-2xl overflow-hidden border border-line grid grid-cols-1 lg:grid-cols-2">
                    <SignUpForm />
                    <WelcomePanel />
                </div>
            </div>
        </div>
    );
}

import { FaEnvelope, FaEye, FaLock, FaUser } from "react-icons/fa";
import InputField from "../../UI/InputField";

export default function RegisterFrom() {
    return (
        <div className="p-10 bg-gradient-to-br from-[#1E1B4B] to-[#4F33B3]">
            <h2 className="text-3xl font-bold text-blue-400 mb-1">Sign Up</h2>
            <div className="w-16 h-1 bg-cyan-400 mb-4"></div>

            <p className="text-gray-300 mb-8">
                Enter Your Correct credentials to access
            </p>

            <div className="space-y-5">
                <InputField
                    icon={<FaUser />}
                    label="UserName"
                    placeholder="Enter Your username"
                />
                <InputField
                    icon={<FaEnvelope />}
                    label="Email"
                    placeholder="Enter Your Email"
                />
                <InputField
                    icon={<FaLock />}
                    label="Password"
                    placeholder="Enter the Password"
                />
                <InputField
                    icon={<FaEye />}
                    label="Confirm Password"
                    placeholder="Enter the Confirm Password"
                />
            </div>

            <button className="mt-8 w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-500 text-white font-semibold ">
                Log In
            </button>

            <p className="mt-6 text-center text-gray-300 text-sm">
                Already have an account?{" "}
                <a
                    href="/login"
                    className="text-blue-400 cursor-pointer hover:underline"
                >
                    Sign In
                </a>
            </p>
        </div>
    );
}

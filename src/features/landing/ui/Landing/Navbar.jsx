import { useNavigate } from "react-router-dom";
import LogoImg from "/Image/Logo.png";

const Navbar = () => {
    const nav = useNavigate();

    const HandleNavigation = () => {
        nav("/login");
    };

    const HandleSupportNavigation = () => {
        nav("/support");
    };

    const HandleNavigationLogo = () => {
        nav("/");
    };

    return (
        <nav className="flex justify-between items-center px-6 md:px-10 py-4 bg-[#1E1B4B] backdrop-blur-sm border-b border-gray-700">
            {/* Logo */}
            <div
                onClick={HandleNavigationLogo}
                className="flex items-center gap-2 cursor-pointer"
            >
                <img
                    src={LogoImg}
                    className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600"
                    alt="ResolveNow logo"
                />

                <span className="font-bold text-xl text-white">ResolveNow</span>
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-4">
                <button
                    onClick={HandleSupportNavigation}
                    className="px-5 py-2 rounded-full border border-gray-600 hover:border-blue-500 text-gray-300 hover:text-white transition-all duration-300"
                >
                    Support
                </button>

                <button
                    onClick={HandleNavigation}
                    className="px-6 py-2 rounded-full cursor-pointer bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9] hover:from-[#0284C7] hover:to-[#5B21B6] text-white text-sm font-medium transition-all duration-300 hover:scale-105 shadow-md"
                >
                    Log in
                </button>
            </div>
        </nav>
    );
};

export default Navbar;

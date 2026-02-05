import { useState } from "react";
import { FaBars, FaSearch, FaUser } from "react-icons/fa";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../../Store/AuthSlice";
import Button from "../UI/Button";
import InputField from "../UI/InputField";
import LogoImg from "/Image/Logo.png";

export default function Navbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    const handleNavigationProfile = () => {
        navigate("/profile");
    };

    const menuItems = [
        { label: "Home", url: "/home" },
        { label: "Trending", url: "/trending" },
        { label: "Notifications", url: "/notify" },
        { label: "Map", url: "/map" },
    ];

    return (
        <nav className="w-full sticky top-0 z-50 bg-[#1B1C4A] px-4 md:px-10 py-4">
            <div className="flex items-center justify-between">
                {/* Left */}
                <div className="flex items-center gap-4 md:gap-10">
                    <img
                        src={LogoImg}
                        alt="Logo"
                        className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600"
                    />

                    {/* Desktop Menu */}
                    <div className="hidden lg:flex gap-6 text-white text-sm">
                        {menuItems.map((item) => (
                            <span
                                key={item.url}
                                onClick={() => navigate(item.url)}
                                className="cursor-pointer hover:text-gray-300"
                            >
                                {item.label}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="hidden lg:flex items-center justify-center w-72 text-gray-600">
                    <InputField
                        placeholder="Track Complaints..."
                        icon={<FaSearch />}
                    />
                </div>

                {/* Right */}
                <div className="hidden lg:flex items-center gap-4">
                    <button className="px-6 py-2 rounded-full bg-gradient-to-r from-purple-600 to-blue-500 text-white text-sm">
                        File Complaint
                    </button>

                    <div
                        onClick={handleNavigationProfile}
                        className="w-9 h-9 flex items-center justify-center bg-white rounded-full cursor-pointer"
                    >
                        <FaUser className="text-gray-700" />
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        onClick={handleLogout}
                        title="Logout"
                    >
                        Logout
                    </Button>
                </div>

                {/* Mobile Hamburger */}
                <button
                    className="lg:hidden text-white text-xl"
                    onClick={() => setOpen(!open)}
                >
                    <FaBars />
                </button>
            </div>

            {/* Mobile Menu */}
            {open && (
                <div className="lg:hidden mt-4 flex flex-col gap-4 text-white text-sm">
                    <span className="bg-white text-[#1B1C4A] px-4 py-1 rounded-full w-fit">
                        Home
                    </span>
                    <span>About</span>
                    <span>Market</span>
                    <span>Services</span>

                    <div className="flex items-center bg-white rounded-full px-4 py-2">
                        <FaSearch className="text-gray-500 mr-2" />
                        <input
                            type="text"
                            placeholder="Track Complaints..."
                            className="outline-none w-full text-sm"
                        />
                    </div>

                    <button className="w-full py-2 rounded-full bg-gradient-to-r from-purple-600 to-blue-500 text-white">
                        File Complaint
                    </button>

                    <Button
                        type="submit"
                        variant="primary"
                        onClick={handleLogout}
                        title="Logout"
                    >
                        Logout
                    </Button>
                </div>
            )}
        </nav>
    );
}

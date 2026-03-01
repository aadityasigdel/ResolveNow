import { useState } from "react";
import {
    FaBars,
    FaBell,
    FaFire,
    FaHome,
    FaMapMarkerAlt,
    FaPlus,
    FaSignOutAlt,
    FaUser,
    FaUserFriends,
} from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { logout } from "../../Store/AuthSlice";
import Button from "../ReusableComponents/Button";
import LogoImg from "/Image/Logo.png";

export default function Navbar() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const [open, setOpen] = useState(false);

    const user = useSelector((state) => state.auth.user);

    const menuItems = [
        { label: "Home", url: "/home", icon: <FaHome /> },
        { label: "Trending", url: "/trending", icon: <FaFire /> },
        { label: "Notifications", url: "/notify", icon: <FaBell /> },
        { label: "Map", url: "/map", icon: <FaMapMarkerAlt /> },
        { label: "Friends", url: "/friend", icon: <FaUserFriends /> },
    ];

    const isActive = (url) => location.pathname === url;

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
        setOpen(false);
    };

    return (
        <nav className="w-full sticky top-0 z-50 bg-[#1B1C4A] px-4 md:px-10 py-4">
            <div className="flex items-center justify-between">
                {/* LEFT: Logo + Nav */}
                <div className="flex items-center gap-6">
                    {/* Logo */}
                    <div
                        className="flex items-center gap-3 cursor-pointer"
                        onClick={() => navigate("/home")}
                    >
                        <img
                            src={LogoImg}
                            alt="ResolveNow logo"
                            className="w-8 h-8 rounded-lg"
                        />
                        <span className="hidden md:block text-white font-bold">
                            ResolveNow
                        </span>
                    </div>

                    {/* Navigation */}
                    <div className="hidden lg:flex items-center gap-3">
                        {menuItems.map((item) => (
                            <button
                                key={item.url}
                                onClick={() => navigate(item.url)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                                    isActive(item.url)
                                        ? "bg-blue-600/20 text-blue-400"
                                        : "text-gray-300 hover:text-white"
                                }`}
                            >
                                {item.icon}
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="hidden lg:flex items-center gap-8">
                    <button
                        onClick={() => navigate("/submit")}
                        className="flex items-center gap-2 px-4 py-2 bg-purple-600 rounded-lg text-white"
                    >
                        <FaPlus />
                        File Complaint
                    </button>

                    <button
                        onClick={() => navigate("/profile")}
                        className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center"
                    >
                        {user?.avatar ? (
                            <img
                                src={user.avatar}
                                alt="User avatar"
                                className="w-9 h-9 rounded-full"
                            />
                        ) : (
                            <FaUser className="text-white" />
                        )}
                    </button>

                    <Button
                        onClick={handleLogout}
                        variant="ghost"
                        className="flex items-center justify-center gap-2"
                    >
                        <FaSignOutAlt /> Logout
                    </Button>
                </div>

                <button
                    className="lg:hidden text-white text-xl"
                    onClick={() => setOpen(!open)}
                >
                    <FaBars />
                </button>
            </div>

            {/* Mobile Menu */}
            {open && (
                <div className="lg:hidden mt-4 flex flex-col gap-4 text-white">
                    {menuItems.map((item) => (
                        <button
                            key={item.url}
                            onClick={() => {
                                navigate(item.url);
                                setOpen(false);
                            }}
                            className={`text-left px-3 py-2 rounded ${
                                isActive(item.url)
                                    ? "bg-blue-600/20 text-blue-400"
                                    : ""
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}

                    <button
                        onClick={() => navigate("/file-complaint")}
                        className="py-2 bg-purple-600 rounded"
                    >
                        File Complaint
                    </button>

                    <button
                        onClick={() => navigate("/profile")}
                        className="py-2 bg-white/10 rounded"
                    >
                        My Profile
                    </button>

                    <Button onClick={handleLogout}>Logout</Button>
                </div>
            )}
        </nav>
    );
}

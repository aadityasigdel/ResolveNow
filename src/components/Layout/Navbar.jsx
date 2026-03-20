import { useState } from "react";
import {
    FaBars,
    FaBell,
    FaChartLine,
    FaHome,
    FaSignOutAlt,
    FaTimes,
    FaUserCircle,
    FaUsers,
} from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../../Store/AuthSlice";
import LogoImg from "/Image/Logo.png";

const Navbar = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useSelector((state) => state.auth);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        dispatch(logout());
        navigate("/login");
    };

    const navLinks = [
        { name: "Home", path: "/Home", icon: <FaHome /> },
        { name: "Feed", path: "/Trending", icon: <FaChartLine /> },
        { name: "Friends", path: "/Friend", icon: <FaUsers /> },
        { name: "Map", path: "/map", icon: <FaBell /> },
        { name: "Notifications", path: "/notification", icon: <FaBell /> },
        { name: "Announcements", path: "/Announcement", icon: <FaBell /> },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="sticky top-0 z-50 bg-[#0F172A]/80 backdrop-blur-md border-b border-white/10 px-4 md:px-8 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                {/* Logo */}
                <Link
                    to="/IndividualHome"
                    className="flex items-center gap-2 group"
                >
                    <img
                        src={LogoImg}
                        alt="ResolveNow"
                        className="w-9 h-9 transition-transform group-hover:scale-110"
                    />
                    <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                        ResolveNow
                    </span>
                </Link>

                {/* Desktop Nav Links */}
                <div className="hidden md:flex items-center gap-1">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${isActive(link.path)
                                    ? "bg-blue-600/20 text-blue-400"
                                    : "text-gray-400 hover:text-white hover:bg-white/5"
                                }`}
                        >
                            {link.icon}
                            {link.name}
                        </Link>
                    ))}
                </div>

                {/* User Actions */}
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <button
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            className="flex items-center gap-2 p-1 rounded-full hover:bg-white/5 transition-colors"
                        >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center border border-white/20 overflow-hidden">
                                {user?.avatar ? (
                                    <img
                                        src={user.avatar.startsWith('data:') ? user.avatar : `data:image/png;base64,${user.avatar}`}
                                        alt={user.name || "User"}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.src = "/default-avatar.png";
                                        }}
                                    />
                                ) : (
                                    <img src="/default-avatar.png" alt="Default Avatar" className="w-full h-full object-cover" />
                                )}
                            </div>
                            <span className="hidden sm:block text-sm font-medium text-gray-200">
                                {user?.name || "User"}
                            </span>
                        </button>

                        {/* Dropdown */}
                        {dropdownOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setDropdownOpen(false)}
                                />
                                <div className="absolute right-0 mt-2 w-48 bg-[#1E293B] border border-white/10 rounded-xl shadow-2xl py-2 z-20 animate-in fade-in slide-in-from-top-2 duration-200">
                                    <Link
                                        to="/Profile"
                                        className="flex items-center gap-3 px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
                                        onClick={() => setDropdownOpen(false)}
                                    >
                                        <FaUserCircle className="text-gray-500" />
                                        Profile
                                    </Link>
                                    <div className="h-px bg-white/5 my-1" />
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-red-400/10 transition-colors"
                                    >
                                        <FaSignOutAlt />
                                        Logout
                                    </button>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden p-2 text-gray-400 hover:text-white"
                    >
                        {mobileMenuOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="md:hidden mt-4 pb-4 space-y-1 border-t border-white/5 animate-in slide-in-from-top-4 duration-200">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all ${isActive(link.path)
                                    ? "bg-blue-600/20 text-blue-400"
                                    : "text-gray-400 hover:text-white hover:bg-white/5"
                                }`}
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            {link.icon}
                            {link.name}
                        </Link>
                    ))}
                </div>
            )}
        </nav>
    );
};

export default Navbar;

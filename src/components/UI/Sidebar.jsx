import React from "react";
import { useNavigate } from "react-router-dom";

const Sidebar = ({
    menuItems = [],
    activeMenu = "",
    onLogout = () => {},
    headerText = "Navigation",
}) => {
    const navigate = useNavigate();

    return (
        <aside className="w-full md:w-64 p-4 md:p-6 flex flex-col gap-4 bg-[#1E1B4B] min-h-screen">
            {/* Header */}
            <h2 className="text-xl md:text-2xl font-bold mb-4 md:mb-6">
                {headerText}
            </h2>

            {/* Navigation */}
            <nav className="flex flex-col gap-2 overflow-x-auto md:overflow-visible">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => navigate(item.path)} //
                        className={`px-4 py-2 rounded-lg transition-all duration-200 whitespace-nowrap ${
                            activeMenu === item.name
                                ? "bg-gradient-to-r from-[#6D28D9] to-[#0EA5E9]"
                                : "bg-[#334155] hover:bg-[#6D28D9]/20"
                        }`}
                        aria-label={`Navigate to ${item.name}`}
                    >
                        {item.icon && <span className="mr-2">{item.icon}</span>}
                        {item.name}
                    </button>
                ))}
            </nav>

            {/* Logout */}
            <button
                onClick={onLogout}
                className="mt-auto px-4 py-2 bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] rounded-lg font-semibold shadow-lg hover:opacity-90 transition-all duration-200 text-sm md:text-base"
            >
                Logout
            </button>
        </aside>
    );
};

export default Sidebar;

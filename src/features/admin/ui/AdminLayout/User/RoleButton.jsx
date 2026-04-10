import { useEffect, useRef, useState } from "react";
import { FaBuilding, FaCrown, FaEllipsisV, FaUser } from "react-icons/fa";

const ROLES = [
    { key: "admin", label: "Admin", icon: FaCrown, desc: "Full system access", color: "purple" },
    { key: "organization", label: "Organization", icon: FaBuilding, desc: "Post and manage events", color: "green" },
    { key: "user", label: "User", icon: FaUser, desc: "Browse and attend events", color: "blue" },
];

export default function RoleButton({ user, onSwitch, disabled }) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);


    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleRoleSelect = (roleKey) => {
        if (roleKey !== user.role) {
            onSwitch(user.user_id, roleKey); 
        }
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={menuRef}>
          
            <button
                onClick={() => setIsOpen(!isOpen)}
                disabled={disabled}
                className="p-2 bg-gray-700 text-white rounded-full hover:bg-gray-600 disabled:opacity-50 transition-colors w-10 h-10 flex items-center justify-center"
            >
                <FaEllipsisV />
            </button>

           
            {isOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-gray-800 rounded-lg shadow-lg border border-gray-700 z-50">
                    <div className="py-1">
                        <div className="px-4 py-2 text-xs text-gray-400 border-b border-gray-700">
                            Change user role
                        </div>

                        {ROLES.map((role) => {
                            const isCurrent = user.role === role.key;
                            return (
                                <button
                                    key={role.key}
                                    onClick={() => handleRoleSelect(role.key)}
                                    disabled={disabled}
                                    className={`w-full text-left px-4 py-3 text-sm hover:bg-gray-700 transition-colors flex items-center gap-3 ${
                                        isCurrent ? `bg-${role.color}-900/30` : ""
                                    }`}
                                >
                                    <span className="text-lg">
                                        <role.icon />
                                    </span>
                                    <div className="flex-1">
                                        <div className={`font-medium ${isCurrent ? `text-${role.color}-300` : "text-gray-200"}`}>
                                            {role.label}
                                        </div>
                                        <div className="text-xs text-gray-400">{role.desc}</div>
                                    </div>
                                    {isCurrent && (
                                        <span className={`text-xs bg-${role.color}-700 px-2 py-1 rounded text-white`}>
                                            Current
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

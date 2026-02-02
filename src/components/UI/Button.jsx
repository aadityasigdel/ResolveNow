import React from "react";

const Button = ({
    children,
    variant = "primary",
    fullWidth = false,
    className = "",
    ...props
}) => {
    const baseClasses =
        "py-3 px-6 rounded-lg font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900";

    const variants = {
        primary:
            "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white",
        secondary:
            "bg-gray-800 hover:bg-gray-700 text-white border border-gray-700",
        outline:
            "bg-transparent hover:bg-gray-800 text-gray-300 border border-gray-600",
        ghost: "bg-transparent hover:bg-gray-800 text-gray-300",
    };

    const widthClass = fullWidth ? "w-full" : "";

    return (
        <button
            className={`${baseClasses} ${variants[variant]} ${widthClass} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;

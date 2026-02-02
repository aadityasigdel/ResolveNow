
const Button = ({
    children,
    variant = "primary",
    fullWidth = false,
    className = "",
    ...props
}) => {
    const baseClasses =
        "rounded-lg font-medium transition-all duration-300 " +
        "focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-1 focus:ring-offset-purple-900";

    const variants = {
        primary:
            "py-3 px-6 bg-gradient-to-r cursor-pointer from-[#0EA5E9] to-[#6D28D9] " +
            "hover:from-[#38BDF8] hover:to-[#7C3AED] text-white",

        secondary:
            "py-3 px-6 border-2 border-gray-600 text-gray-300 " +
            "hover:border-blue-500 hover:text-blue-400 " +
            "flex items-center justify-center gap-3 hover:scale-105 cursor-pointer",
    };

    return (
        <button
            className={`${baseClasses} ${variants[variant]} ${
                fullWidth ? "w-full" : ""
            } ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;

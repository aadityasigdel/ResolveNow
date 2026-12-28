const Divider = ({ text = "Or", className = "", orientation = "horizontal" }) => {
    if (orientation === "vertical") {
        return (
            <div
                aria-orientation="vertical"
                role="separator"
                className={`mx-3 h-full border-l border-line ${className}`}
            />
        );
    }

    return (
        <div
            role={text ? undefined : "separator"}
            aria-orientation="horizontal"
            className={`relative my-6 ${className}`}
        >
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-line"></div>
            </div>
            {text && (
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 font-ui text-secondary bg-paper">{text}</span>
                </div>
            )}
        </div>
    );
};

export default Divider;

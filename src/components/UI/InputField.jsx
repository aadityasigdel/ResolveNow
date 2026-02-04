import React from "react";

const InputField = ({
    label,
    type = "text",
    placeholder,
    icon,
    className = "",
    ...props
}) => {
    return (
        <div className="w-full">
            {label && (
                <label className="block text-gray-300 text-sm font-medium mb-2">
                    {label}
                </label>
            )}

            <div className="relative">
                {icon && (
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        {icon}
                    </div>
                )}

                <input
                    type={type}
                    className={`w-full py-2 px-4 bg-white border rounded-full 
                    focus:outline-none focus:ring-2 focus:ring-blue-500 
                    ${icon ? "pl-10" : ""} ${className}`}
                    placeholder={placeholder}
                    {...props}
                />
            </div>
        </div>
    );
};

export default InputField;

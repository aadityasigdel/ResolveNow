import React from "react";

const InputField = ({ label, type = "text", placeholder, icon, ...props }) => {
    return (
        <div className="mb-6">
            <label className="block text-gray-300 text-sm font-medium mb-2">
                {label}
            </label>
            <div className="relative">
                {icon && (
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        {icon}
                    </div>
                )}
                <input
                    type={type}
                    className={`w-full py-3 px-4 bg-white border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${icon ? "pl-10" : ""}`}
                    placeholder={placeholder}
                    {...props}
                />
            </div>
        </div>
    );
};

export default InputField;

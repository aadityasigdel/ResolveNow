import React from 'react';

const Checkbox = ({ label, ...props }) => {
    return (
        <div className="flex items-center">
            <input
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-700 rounded bg-gray-800"
                {...props}
            />
            <label className="ml-2 block text-sm text-gray-300">
                {label}
            </label>
        </div>
    );
};

export default Checkbox;
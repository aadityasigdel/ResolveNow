import React, { useId } from 'react';

const Checkbox = ({ label, id, className = "", ...props }) => {
    const generatedId = useId();
    const checkboxId = id || generatedId;

    return (
        <div className="flex items-center">
            <input
                id={checkboxId}
                type="checkbox"
                className={`h-5 w-5 shrink-0 accent-rust border-line rounded bg-surface cursor-pointer
                focus:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2
                disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
                {...props}
            />
            {label && (
                <label
                    htmlFor={checkboxId}
                    className="ml-2 min-h-11 flex items-center font-ui text-sm text-secondary cursor-pointer"
                >
                    {label}
                </label>
            )}
        </div>
    );
};

export default Checkbox;

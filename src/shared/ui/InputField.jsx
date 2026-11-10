import React, { useId } from "react";

const InputField = ({
    label,
    type = "text",
    placeholder,
    icon,
    description,
    error,
    id,
    className = "",
    ...props
}) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const descriptionId = description ? `${inputId}-description` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;
    const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={inputId}
                    className="block font-ui text-secondary text-sm font-medium mb-2"
                >
                    {label}
                </label>
            )}

            <div className="relative">
                {icon && (
                    <div
                        aria-hidden="true"
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    >
                        {icon}
                    </div>
                )}

                <input
                    id={inputId}
                    type={type}
                    aria-invalid={error ? "true" : undefined}
                    aria-describedby={describedBy}
                    className={`w-full min-h-11 py-2 px-4 font-ui bg-surface text-primary border rounded-xl
                    placeholder:text-muted/70
                    hover:border-rust
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-1 focus-visible:ring-offset-paper focus:border-action
                    disabled:cursor-not-allowed disabled:opacity-60
                    ${error ? "border-danger" : "border-line"}
                    ${icon ? "pl-10" : ""}
                    ${props.readOnly ? "bg-surface-dim" : ""}
                    ${className}`}
                    placeholder={placeholder}
                    {...props}
                />
            </div>

            {description && (
                <p id={descriptionId} className="mt-1.5 font-ui text-muted text-xs">
                    {description}
                </p>
            )}

            {error && (
                <p id={errorId} className="mt-1.5 font-ui text-danger text-xs" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
};

export default InputField;

import { useId } from "react";

export default function EditUserField({
    label,
    name,
    value,
    onChange,
    type = "text",
    textarea = false,
    placeholder = "",
    rows = 3,
    className = "",
    required = false,
    disabled = false,
}) {
    const id = useId();

    const sharedProps = {
        id,
        name,
        value,
        onChange,
        placeholder,
        required,
        disabled,
        className: "form-control",
    };

    return (
        <div className={`space-y-1 ${className}`.trim()}>
            <label htmlFor={id} className="form-label">
                {label}
                {required && (
                    <span className="ml-1 text-status-danger-text" aria-hidden="true">
                        *
                    </span>
                )}
            </label>

            {textarea ? (
                <textarea {...sharedProps} rows={rows} className="form-control resize-y min-h-20" />
            ) : (
                <input {...sharedProps} type={type} />
            )}
        </div>
    );
}

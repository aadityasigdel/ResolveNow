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
    const baseInputClasses = `
        w-full mt-1.5 p-3 
        bg-[#25267a]/20 
        border border-white/10 
        rounded-lg 
        text-white 
        placeholder-gray-500
        focus:outline-none 
        focus:ring-2 
        focus:ring-[#1B1C4A] 
        focus:border-transparent
        transition-all 
        duration-200
        hover:bg-[#25267a]/30
        disabled:opacity-50
        disabled:cursor-not-allowed
        ${className}
    `;

    return (
        <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-300 tracking-wide">
                {label}
                {required && <span className="text-red-400 ml-1">*</span>}
            </label>

            {textarea ? (
                <textarea
                    name={name}
                    value={value}
                    onChange={onChange}
                    rows={rows}
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                    className={`${baseInputClasses} resize-y min-h-[80px]`}
                />
            ) : (
                <input
                    type={type}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    required={required}
                    disabled={disabled}
                    className={baseInputClasses}
                />
            )}
        </div>
    );
}

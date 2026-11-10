const Button = ({
    children,
    variant = "primary",
    size = "md",
    fullWidth = false,
    loading = false,
    isLoading = false,
    type = "button",
    className = "",
    ...props
}) => {
    const baseClasses =
        "inline-flex items-center justify-center rounded-lg font-ui font-medium transition-colors duration-150 " +
        "focus:outline-none focus:ring-2 focus:ring-rust/40 focus:ring-offset-2 focus:ring-offset-app " +
        "focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-app " +
        "disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer aria-busy:cursor-wait";

    const sizes = {
        sm: "min-h-9 px-4 py-2 text-sm",
        md: "min-h-11 px-6 py-3 text-sm",
        lg: "min-h-12 px-7 py-3.5 text-base",
    };

    const variants = {
        primary: "bg-action text-paper hover:bg-action-hover active:bg-action-pressed",

        secondary:
            "border border-border text-primary " +
            "hover:border-action hover:text-action active:bg-control-hover",

        tertiary:
            "border border-transparent text-action " +
            "hover:bg-rust-soft active:bg-rust-soft/80",

        ghost:
            "border border-transparent text-secondary " +
            "hover:text-primary hover:bg-control-hover active:bg-control-hover",

        danger: "bg-danger text-paper hover:bg-danger-hover active:bg-danger-hover",

        success: "bg-moss text-paper hover:bg-moss-hover active:bg-moss-hover",

        warning:
            "border border-status-warning-border bg-status-warning text-status-warning-text " +
            "hover:bg-status-warning/70 active:bg-status-warning/60",
    };

    const isBusy = loading || isLoading;
    const selectedSize = sizes[size] || sizes.md;
    const selectedVariant = variants[variant] || variants.primary;
    const disabled = Boolean(props.disabled) || isBusy;
    const ariaBusy = isBusy ? "true" : props["aria-busy"];
    const nativeProps = { ...props };
    delete nativeProps.disabled;
    delete nativeProps["aria-busy"];
    delete nativeProps.type;

    return (
        <button
            type={type}
            disabled={disabled}
            aria-busy={ariaBusy}
            className={`${baseClasses} ${selectedSize} ${selectedVariant} ${
                fullWidth ? "w-full" : ""
            } ${className}`.trim()}
            {...nativeProps}
        >
            {isBusy && (
                <span
                    aria-hidden="true"
                    className="mr-2 h-4 w-4 shrink-0 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin"
                />
            )}
            {isBusy && <span className="sr-only">Loading</span>}
            {children}
        </button>
    );
};

export default Button;

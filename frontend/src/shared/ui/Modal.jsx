import { useEffect, useId } from "react";

/**
 * Accessible, theme-aware modal. Styling lives in index.css
 * (.modal-overlay, .modal-backdrop, .modal-panel--themed, ...).
 *
 * Props:
 *  - title      heading text
 *  - icon       optional node rendered before the title
 *  - onClose    called on Escape / backdrop click
 *  - actions    node rendered in the footer (usually <Button>s)
 *  - children   body content
 */
export default function Modal({ title, icon = null, onClose, actions = null, children }) {
    const titleId = useId();

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose?.();
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    return (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby={titleId}>
            <div className="modal-backdrop" onClick={onClose} />
            <div className="modal-panel--themed">
                <div className="flex items-center gap-2 mb-3">
                    {icon}
                    <h2 id={titleId} className="modal-title">
                        {title}
                    </h2>
                </div>
                {children}
                {actions && <div className="modal-actions">{actions}</div>}
            </div>
        </div>
    );
}

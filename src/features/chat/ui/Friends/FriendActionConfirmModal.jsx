import { AlertTriangle } from "lucide-react";

export default function FriendActionConfirmModal({
    isOpen,
    title,
    message,
    confirmText = "Confirm",
    cancelText = "Cancel",
    onConfirm,
    onClose,
    loading = false,
    danger = false,
}) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay z-[130]">
            <div
                className="modal-backdrop"
                onClick={onClose}
            />

            <div className="modal-panel--themed">
                <div className="mb-4 flex items-start gap-3">
                    <div
                        className={`mt-0.5 rounded-xl p-2 ${
                            danger
                                ? "bg-status-danger text-status-danger-text"
                                : "bg-status-info text-status-info-text"
                        }`}
                    >
                        <AlertTriangle size={18} />
                    </div>

                    <div>
                        <h3 className="modal-title">{title}</h3>
                        <p className="modal-text mt-1">{message}</p>
                    </div>
                </div>

                <div className="modal-actions">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="btn btn-secondary"
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
                    >
                        {loading ? "Processing..." : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}
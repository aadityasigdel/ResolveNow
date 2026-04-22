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
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={onClose}
            />

            <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#14184B] p-6 shadow-2xl">
                <div className="mb-4 flex items-start gap-3">
                    <div
                        className={`mt-0.5 rounded-xl p-2 ${
                            danger
                                ? "bg-red-500/15 text-red-300"
                                : "bg-sky-500/15 text-sky-300"
                        }`}
                    >
                        <AlertTriangle size={18} />
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-white">{title}</h3>
                        <p className="mt-1 text-sm text-white/70">{message}</p>
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white/80 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className={`rounded-lg px-4 py-2 font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ${
                            danger
                                ? "bg-gradient-to-r from-red-500 to-rose-600"
                                : "bg-gradient-to-r from-[#0EA5E9] to-[#6D28D9]"
                        }`}
                    >
                        {loading ? "Processing..." : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}
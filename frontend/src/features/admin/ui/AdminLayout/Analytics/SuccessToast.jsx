export default function SuccessToast({ message }) {
    if (!message) return null;

    return (
        <div className="toast-base toast-success" role="status" aria-live="polite">
            {message}
        </div>
    );
}

export default function UserInfoRow({ label, value, isImportant = false }) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center py-3 border-b border-white/10 last:border-0">
            <span className="text-gray-400 sm:w-1/3">{label}</span>
            <span
                className={`font-medium ${
                    isImportant ? "text-white" : "text-gray-300"
                }`}
            >
                {value || "—"}
            </span>
        </div>
    );
}

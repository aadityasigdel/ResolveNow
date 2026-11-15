export default function UserInfoRow({ label, value, isImportant = false }) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center py-3 border-b border-border last:border-0">
            <dt className="text-secondary sm:w-1/3">{label}</dt>
            <dd className={`font-medium ${isImportant ? "text-primary" : "text-secondary"}`}>{value || "—"}</dd>
        </div>
    );
}

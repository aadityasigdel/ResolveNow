import UserInfoRow from "./UserInfoRow";

export default function UserCard({ user, onEdit, onBack }) {
    const formatDate = (dateString) => {
        if (!dateString) return "—";
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    return (
        <div className="bg-[#14184B]/50 rounded-xl p-6 border border-white/10">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6 pb-4 border-b border-white/10">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-indigo-500 flex items-center justify-center text-2xl font-bold">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                    <h2 className="text-2xl font-semibold">
                        {user.name || "Unknown User"}
                    </h2>
                    <p className="text-gray-400">
                        User ID: {user.user_id || user.id || "N/A"}
                    </p>
                </div>
            </div>

            {/* Info */}
            <div className="space-y-1">
                <UserInfoRow label="Full Name" value={user.name} isImportant />
                <UserInfoRow label="Email" value={user.email} />
                <UserInfoRow label="Role" value={user.role} />
                <UserInfoRow
                    label="Contact Number"
                    value={user.contact_number}
                />
                <UserInfoRow
                    label="Member Since"
                    value={formatDate(user.created_at)}
                />
            </div>

            {/* Actions */}
            <div className="mt-6 pt-4 border-t border-white/10 flex gap-3">
                <button
                    onClick={onEdit}
                    className="px-4 py-2 bg-[#1B1C4A] hover:bg-[#25267a] rounded-lg"
                >
                    Edit User
                </button>
                <button
                    onClick={onBack}
                    className="px-4 py-2 bg-[#1B1C4A] hover:bg-[#25267a] rounded-lg"
                >
                    Back to Users
                </button>
            </div>
        </div>
    );
}

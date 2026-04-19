import UserRow from "./UserRow";

export default function UserTable({ users, onSwitch, onToggleBlock, currentUserId, disabled }) {
    const validUsers = Array.isArray(users)
        ? users.filter((user) => user != null && typeof user === "object")
        : [];

    if (validUsers.length === 0) {
        return (
            <div className="text-center py-12 bg-gray-800 rounded-lg border border-gray-700">
                <p className="text-gray-400 text-lg">No users found.</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto rounded-lg border border-gray-700 bg-[#1B1C4A]/80 ">
            <table className="w-full text-sm">
                <thead className="bg-gray-800 text-gray-300">
                    <tr>
                        <th className="p-4 text-left font-medium">ID</th>
                        <th className="p-4 text-left font-medium">Name</th>
                        <th className="p-4 text-left font-medium">Email</th>
                        <th className="p-4 text-left font-medium">Role</th>
                        <th className="p-4 text-left font-medium">Contact</th>
                        <th className="p-4 text-left font-medium">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                    {validUsers.map((user, index) => (
                        <UserRow
                            key={user?.user_id ? `user-${user.user_id}` : `user-idx-${index}`}
                            user={user}
                            onSwitch={onSwitch}
                            onToggleBlock={onToggleBlock}
                            currentUserId={currentUserId}
                            disabled={disabled}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );
}

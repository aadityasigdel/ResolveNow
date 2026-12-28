import Button from "../../../../../../shared/ui/Button";
import UserInfoRow from "./UserInfoRow";

const formatDate = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
};

export default function UserCard({ user, onEdit }) {
    return (
        <article className="panel panel-body">
            <header className="flex items-center gap-4 mb-6 pb-4 divider-b">
                <div className="avatar-initial" aria-hidden="true">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                    <h2 className="font-display text-2xl font-semibold text-primary">
                        {user.name || "Unknown User"}
                    </h2>
                    <p className="text-secondary">User ID: {user.user_id || user.id || "N/A"}</p>
                </div>
            </header>

            <dl className="space-y-1">
                <UserInfoRow label="Full Name" value={user.name} isImportant />
                <UserInfoRow label="Email" value={user.email} />
                <UserInfoRow label="Role" value={user.role} />
                <UserInfoRow label="Contact Number" value={user.contact_number} />
                <UserInfoRow label="Member Since" value={formatDate(user.created_at)} />
            </dl>

            <footer className="mt-6 pt-4 border-t border-border flex gap-3">
                <Button onClick={onEdit}>Edit User</Button>
            </footer>
        </article>
    );
}

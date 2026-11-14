import { useNavigate } from "react-router-dom";
import RoleButton from "./RoleButton";

const ROLE_PILL = {
    admin: "status-pill--info",
    organization: "status-pill--success",
};

export default function UserRow({ user, onSwitch, onToggleBlock, currentUserId, disabled }) {
    const navigate = useNavigate();

    if (!user || typeof user !== "object") return null;

    const openUser = () => navigate(`/admin/user/${user.user_id}`);

    const handleKeyDown = (event) => {
        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            openUser();
        }
    };

    return (
        <tr onClick={openUser} onKeyDown={handleKeyDown} tabIndex={0}>
            <td className="text-secondary">{user.user_id}</td>
            <td className="font-medium">{user.name}</td>
            <td className="text-secondary">{user.email}</td>
            <td>
                <span className={`status-pill capitalize ${ROLE_PILL[user.role] || "status-pill--neutral"}`}>
                    {user.role}
                </span>
            </td>
            <td className="text-secondary">{user.contact_number || <span className="text-muted">—</span>}</td>
            <td>
                <div onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                    <RoleButton
                        user={user}
                        onSwitch={onSwitch}
                        onToggleBlock={onToggleBlock}
                        currentUserId={currentUserId}
                        disabled={disabled}
                    />
                </div>
            </td>
        </tr>
    );
}

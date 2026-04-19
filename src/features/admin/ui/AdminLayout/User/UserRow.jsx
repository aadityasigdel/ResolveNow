import { useNavigate } from "react-router-dom";
import RoleButton from "./RoleButton";

export default function UserRow({ user, onSwitch, onToggleBlock, currentUserId, disabled }) {
    const navigate = useNavigate();

    if (!user || typeof user !== "object") return null;

    const handleRowClick = () => {
        navigate(`/admin/user/${user.user_id}`); 
    };

    return (
        <tr
            onClick={handleRowClick}
            className="hover:bg-gray-800/50 transition-colors border-b border-gray-700 cursor-pointer"
        >
            <td className="p-4 text-gray-300">{user.user_id}</td>
            <td className="p-4 text-gray-300 font-medium">{user.name}</td>
            <td className="p-4 text-gray-300">{user.email}</td>
            <td className="p-4">
                <span
                    className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                        user.role === "admin"
                            ? "bg-purple-900 text-purple-200"
                            : user.role === "organization"
                              ? "bg-green-900 text-green-200"
                              : "bg-blue-900 text-blue-200"
                    }`}
                >
                    {user.role}
                </span>
            </td>
            <td className="p-4 text-gray-300">
                {user.contact_number || <span className="text-gray-500">—</span>}
            </td>
            <td className="p-4">
                <div onClick={(e) => e.stopPropagation()}>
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

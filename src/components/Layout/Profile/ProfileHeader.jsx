import { FaMapMarkerAlt, FaEdit, FaEnvelope, FaPhone } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function ProfileHeader({ user }) {
    const navigate = useNavigate();
    if (!user) return null;

    const initials = user.name
        ? user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
        : "U";

    const handleNav = () => navigate("/EditUser");

    // ✅ Convert base64 avatar properly
    const avatarSrc = user.avatar
        ? `data:image/jpeg;base64,${user.avatar}`
        : null;

    return (
        <div className="bg-[#14184B] rounded-2xl p-6 shadow-xl">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                {/* Avatar */}
                <div className="relative">
                    {avatarSrc ? (
                        <img
                            src={avatarSrc}
                            alt={`${user.name || "User"} avatar`}
                            className="w-24 h-24 rounded-full border-4 border-blue-500 object-cover"
                        />
                    ) : (
                        <div className="w-24 h-24 rounded-full border-4 border-blue-500 bg-gray-600 flex items-center justify-center text-white text-xl font-bold">
                            {initials}
                        </div>
                    )}
                </div>

                {/* User Info */}
                <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-semibold text-white">
                        {user.name || "Unknown User"}
                    </h2>

                    {user.role && (
                        <p className="text-gray-300 text-sm capitalize mt-1">
                            {user.role}
                        </p>
                    )}

                    {user.address && (
                        <div className="flex items-center gap-2 mt-2 text-sm text-gray-400 justify-center md:justify-start">
                            <FaMapMarkerAlt /> {user.address}
                        </div>
                    )}
                </div>

                {/* Edit Button */}
                <button
                    onClick={handleNav}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:scale-105 transition-transform duration-200 mt-4 md:mt-0"
                >
                    <FaEdit /> Edit Profile
                </button>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 text-sm text-gray-300">
                {user.email && (
                    <div className="flex items-center gap-2">
                        <FaEnvelope /> {user.email}
                    </div>
                )}

                <div className="flex items-center gap-2">
                    <FaPhone /> {user.contact_number || "N/A"}
                </div>
            </div>

            {/* Bio */}
            {user.bio && (
                <p className="mt-4 text-gray-300 text-sm italic text-center md:text-left">
                    "{user.bio}"
                </p>
            )}
        </div>
    );
}

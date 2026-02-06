import { FaMapMarkerAlt, FaEdit, FaEnvelope, FaPhone } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

export default function ProfileHeader({ user }) {
    if (!user) return null;

    const navigate = useNavigate();

    const initials = user.name
        ? user.name
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
        : "U";

    const HandleNav = () => {
        navigate("/EditUser");
    };

    return (
        <div className="bg-[#14184B] rounded-2xl p-6 shadow-xl">
            <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="relative">
                    {user.profile_image ? (
                        <img
                            src={user.profile_image}
                            alt="avatar"
                            className="w-24 h-24 rounded-full border-4 border-blue-500 object-cover"
                        />
                    ) : (
                        <div className="w-24 h-24 rounded-full border-4 border-blue-500 bg-gray-600 flex items-center justify-center text-white text-xl font-bold">
                            {initials}
                        </div>
                    )}
                </div>

                <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-semibold">
                        {user.name || "Unknown User"}
                    </h2>
                    {user.role && (
                        <p className="text-gray-300 text-sm capitalize">
                            {user.role}
                        </p>
                    )}

                    {user.address && (
                        <div className="flex items-center gap-2 mt-2 text-sm text-gray-400 justify-center md:justify-start">
                            <FaMapMarkerAlt /> {user.address}
                        </div>
                    )}
                </div>

                <button
                    onClick={HandleNav}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:scale-105 transition mt-4 md:mt-0"
                >
                    <FaEdit /> Edit Profile
                </button>
            </div>

            {/* Extra Info */}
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

            {user.bio && (
                <p className="mt-4 text-gray-300 text-sm italic text-center md:text-left">
                    "{user.bio}"
                </p>
            )}
        </div>
    );
}

import { FaUserFriends, FaSearch, FaUserPlus } from "react-icons/fa";

export default function FriendsHeader({ searchQuery, setSearchQuery }) {
    return (
        <div className="mb-8 space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-white text-3xl font-bold flex items-center gap-3">
                        <FaUserFriends className="text-blue-400" />
                        Friends
                    </h1>
                    <p className="text-white/60 mt-1">
                        Connect and grow your network
                    </p>
                </div>
            </div>

            {/* Single Search */}
            <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
                <input
                    type="text"
                    placeholder="Search users to add..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2.5 w-full rounded-lg bg-white/10 border border-white/20 text-white"
                />
            </div>
        </div>
    );
}

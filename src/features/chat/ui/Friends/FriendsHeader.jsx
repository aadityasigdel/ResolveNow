import { FaUserFriends, FaSearch, FaUserPlus } from "react-icons/fa";

export default function FriendsHeader({ searchQuery, setSearchQuery }) {
    return (
        <div className="mb-8 space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="page-title flex items-center gap-3">
                        <FaUserFriends className="text-accent" />
                        Friends
                    </h1>
                    <p className="page-subtitle">
                        Connect and grow your network
                    </p>
                </div>
            </div>

            <div className="relative">
                <FaSearch className="search-field-icon" />
                <input
                    type="text"
                    placeholder="Search users to add..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-field-input"
                />
            </div>
        </div>
    );
}

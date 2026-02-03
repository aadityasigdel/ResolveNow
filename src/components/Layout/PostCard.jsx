export default function PostCard({
    user,
    timeAgo,
    distance,
    title,
    description,
    imageUrl,
    critical,
    votes,
    reviews,
    location,
}) {
    return (
        <div className="bg-[#1B1C4A] rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 mb-8">
            <div className="p-5 md:p-6 border-b border-[#2A2B6B]">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-[#2A2B6B]" />
                    <div>
                        <p className="font-semibold text-white">{user}</p>
                        <p className="text-sm text-gray-400">
                            {timeAgo} • {distance}
                        </p>
                    </div>
                </div>
                <h2 className="text-xl font-bold text-white mb-1">{title}</h2>
                <p className="text-gray-300">{description}</p>
            </div>

            <div className="relative">
                <img
                    src={imageUrl}
                    alt={title}
                    className="w-full h-48 md:h-64 object-cover"
                    loading="lazy"
                />
                {critical && (
                    <div className="absolute top-3 right-3 bg-[#0B1026]/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm">
                        🔴 Critical
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-[#2A2B6B] flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                        👍 <span className="text-gray-300">{votes} votes</span>
                    </span>
                    <span className="flex items-center gap-1">
                        💬{" "}
                        <span className="text-gray-300">{reviews} reviews</span>
                    </span>
                </div>
                <span className="text-sm text-gray-400">📍 {location}</span>
            </div>

            <div className="flex border-t border-[#2A2B6B] divide-x divide-[#2A2B6B]">
                <button className="flex-1 py-4 flex items-center justify-center gap-2 hover:bg-[#2A2B6B] transition-colors text-purple-400 font-medium">
                    👍 Vote
                </button>
                <button className="flex-1 py-4 flex items-center justify-center gap-2 hover:bg-[#2A2B6B] transition-colors text-blue-400 font-medium">
                    💬 Review
                </button>
                <button className="flex-1 py-4 flex items-center justify-center gap-2 hover:bg-[#2A2B6B] transition-colors text-pink-400 font-medium">
                    ↗️ Share
                </button>
            </div>
        </div>
    );
}

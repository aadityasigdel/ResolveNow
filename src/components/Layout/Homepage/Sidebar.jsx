export default function Sidebar() {
    return (
        <aside className="hidden md:block w-64 bg-[#14184B] p-4">
            <h2 className="text-white mb-4">Friends</h2>

            {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gray-400 rounded-full" />
                    <div>
                        <p className="text-white text-sm">Name</p>
                        <p className="text-gray-400 text-xs">Status</p>
                    </div>
                </div>
            ))}
        </aside>
    );
}

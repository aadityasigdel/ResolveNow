export default function StatCard({ label, value, icon }) {
    return (
        <div className="bg-[#1b1b4d] rounded-xl p-5 shadow-lg border border-white/5 flex items-center gap-4">
            {icon && (
                <div className="p-3 bg-white/5 rounded-lg text-xl">
                    {icon}
                </div>
            )}
            <div className="text-left">
                <p className="text-gray-400 text-sm">{label}</p>
                <p className="text-2xl font-bold mt-1 text-white">{value}</p>
            </div>
        </div>
    );
}

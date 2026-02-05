export default function StatCard({ label, value }) {
    return (
        <div className="bg-[#1b1b4d] rounded-xl p-5 text-center shadow-lg">
            <p className="text-gray-400 text-sm">{label}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
        </div>
    );
}

export default function StatCard({ label, value, icon }) {
    return (
        <div className="font-ui bg-elevated rounded-xl p-5 shadow-lg border border-border-subtle flex items-center gap-4">
            {icon && (
                <div className="p-3 bg-control/40 rounded-lg text-xl">
                    {icon}
                </div>
            )}
            <div className="text-left">
                <p className="text-muted text-sm">{label}</p>
                <p className="text-2xl font-bold mt-1 text-primary">{value}</p>
            </div>
        </div>
    );
}

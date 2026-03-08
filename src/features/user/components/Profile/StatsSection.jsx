import StatCard from "./StatCard";

export default function StatsSection() {
    return (
        <div className="grid grid-cols-3 gap-6 mt-8">
            <StatCard label="Complaints" value="--" />
            <StatCard label="Votes Given" value="--" />
            <StatCard label="Resolved" value="--" />
        </div>
    );
}

import StatCard from "./AdminStatCard";

const GRID_COLUMNS = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
};

const StatsGrid = ({ stats = [], columns = { base: 1, md: 2, lg: 3, xl: 4 } }) => (
    <div className={`grid gap-4 ${GRID_COLUMNS[columns.lg] || GRID_COLUMNS[3]}`}>
        {stats.map((stat) => (
            <StatCard key={stat.label} label={stat.label} value={stat.value}>
                {stat.trend ? (
                    <div className={`trend ${stat.trend > 0 ? "trend--up" : "trend--down"}`}>
                        <span aria-hidden="true">{stat.trend > 0 ? "↗" : "↘"}</span>{" "}
                        {Math.abs(stat.trend)}%
                    </div>
                ) : null}
            </StatCard>
        ))}
    </div>
);

export default StatsGrid;

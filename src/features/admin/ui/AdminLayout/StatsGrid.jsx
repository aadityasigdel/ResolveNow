import React from "react";
import StatCard from "./AdminStatCard";

const StatsGrid = ({
    stats = [],
    columns = { base: 1, md: 2, lg: 3, xl: 4 },
}) => {
    const gridColumns = {
        1: "grid-cols-1",
        2: "grid-cols-1 md:grid-cols-2",
        3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
        4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    };

    return (
        <div
            className={`grid gap-4 ${gridColumns[columns.lg] || gridColumns[3]}`}
        >
            {stats.map((stat, index) => (
                <StatCard
                    key={index}
                    label={stat.label}
                    value={stat.value}
                    gradientFrom={stat.gradientFrom}
                    gradientTo={stat.gradientTo}
                >
                    {stat.trend && (
                        <div
                            className={`text-xs mt-2 ${
                                stat.trend > 0
                                    ? "text-green-400"
                                    : "text-red-400"
                            }`}
                        >
                            {stat.trend > 0 ? "↗" : "↘"} {Math.abs(stat.trend)}%
                        </div>
                    )}
                </StatCard>
            ))}
        </div>
    );
};

export default StatsGrid;

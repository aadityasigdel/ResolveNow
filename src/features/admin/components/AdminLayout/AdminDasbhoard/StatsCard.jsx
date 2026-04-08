import React from "react";
import { FiArrowUp, FiArrowDown } from "react-icons/fi";

const StatsCard = ({
    label,
    value,
    change,
    trend = [],
    icon: Icon,
    color = "from-indigo-500 to-purple-500",
    bgColor = "bg-indigo-500/10",
    borderColor = "border-indigo-500/20",
}) => {
    const isPositive = change >= 0;
    const formattedValue =
        typeof value === "number" ? value.toLocaleString() : value;

    // colors
    const getIconColor = () => {
        if (color.includes("orange")) return "#f97316";
        if (color.includes("red")) return "#ef4444";
        if (color.includes("blue")) return "#3b82f6";
        if (color.includes("cyan")) return "#06b6d4";
        if (color.includes("purple")) return "#a855f7";
        if (color.includes("pink")) return "#ec4899";
        if (color.includes("green")) return "#22c55e";
        if (color.includes("emerald")) return "#10b981";
        return "#6366f1";
    };

    const hasTrend = trend && trend.length > 0;

    const displayTrend = hasTrend ? [...trend] : [];

  
    const normalizedTrend =
        displayTrend.length > 0
            ? displayTrend.map((v) => {
                  const max = Math.max(...displayTrend, 1);
                  return max > 0 ? (v / max) * 32 : 4;
              })
            : [];

    // Calculate statistics
    const trendMin = displayTrend.length > 0 ? Math.min(...displayTrend) : 0;
    const trendMax = displayTrend.length > 0 ? Math.max(...displayTrend) : 0;
    const trendAvg =
        displayTrend.length > 0
            ? (
                  displayTrend.reduce((a, b) => a + b, 0) / displayTrend.length
              ).toFixed(1)
            : 0;


    const lastValue = displayTrend[displayTrend.length - 1] || 0;

    return (
        <div
            className={`group relative p-6 rounded-xl bg-[#1B1C4A]/40 backdrop-blur-sm border ${borderColor} transition-all duration-300 hover:shadow-lg`}
        >
    
            <div
                className={`absolute inset-0 rounded-xl bg-gradient-to-r ${color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
            ></div>

            <div className="flex items-start justify-between mb-4">
                <div
                    className={`p-3 rounded-lg ${bgColor} group-hover:scale-110 transition-transform duration-300`}
                >

                    <Icon size={20} color={getIconColor()} />
                </div>

                {change !== 0 && (
                    <div
                        className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium
                        ${isPositive ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}
                    >
                        {isPositive ? (
                            <FiArrowUp className="text-xs" />
                        ) : (
                            <FiArrowDown className="text-xs" />
                        )}
                        <span>{Math.abs(change)}%</span>
                    </div>
                )}
            </div>

            <div>
                <p className="text-sm text-gray-400 mb-1">{label}</p>
                <div className="flex items-baseline justify-between">
                    <h3 className="text-2xl font-bold text-white">
                        {formattedValue}
                    </h3>

                    {normalizedTrend.length > 0 ? (
                        <div className="relative group/sparkline">
                            <div className="flex items-end gap-0.5 h-8">
                                {normalizedTrend.map((height, i) => (
                                    <div
                                        key={i}
                                        className={`w-1.5 rounded-t-sm transition-all duration-300 ${
                                            i === normalizedTrend.length - 1
                                                ? "bg-gradient-to-t from-indigo-400 to-purple-400 opacity-100"
                                                : "bg-gradient-to-t from-gray-600 to-gray-500 group-hover:opacity-80 opacity-50"
                                        }`}
                                        style={{
                                            height: `${Math.max(4, height)}px`,
                                        }}
                                        title={`Day ${i + 1}: ${displayTrend[i]}`}
                                    ></div>
                                ))}
                            </div>


                            <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover/sparkline:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                                <div className="bg-gray-900 text-xs rounded-lg p-2 border border-gray-700 shadow-xl min-w-[150px]">
                                    <div className="font-medium text-gray-300 mb-1 flex items-center gap-1">
                                        <span
                                            className={`w-2 h-2 rounded-full bg-gradient-to-r ${color}`}
                                        ></span>
                                        {label} Trend
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex justify-between gap-4">
                                            <span className="text-gray-400">
                                                Period:
                                            </span>
                                            <span className="text-white font-medium">
                                                {displayTrend.length} days
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="text-gray-400">
                                                Min:
                                            </span>
                                            <span className="text-white font-medium">
                                                {trendMin}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="text-gray-400">
                                                Max:
                                            </span>
                                            <span className="text-white font-medium">
                                                {trendMax}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="text-gray-400">
                                                Avg:
                                            </span>
                                            <span className="text-white font-medium">
                                                {trendAvg}
                                            </span>
                                        </div>
                                        {displayTrend.length > 0 && (
                                            <>
                                                <div className="border-t border-gray-700 my-1"></div>
                                                <div className="flex justify-between gap-4">
                                                    <span className="text-gray-400">
                                                        Latest:
                                                    </span>
                                                    <span className="text-white font-medium">
                                                        {lastValue}
                                                    </span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (

                        <div className="text-xs text-gray-600 italic">
                            No trend data
                        </div>
                    )}
                </div>

                {displayTrend.length > 0 && (
                    <div className="flex items-center gap-2 mt-2 text-xs">
                        <span className="text-gray-500">
                            Last {displayTrend.length} days:
                        </span>
                        <div className="flex gap-1">
                            {displayTrend.slice(-3).map((val, i) => (
                                <span
                                    key={i}
                                    className="px-1.5 py-0.5 rounded bg-gray-700/50 text-gray-300"
                                >
                                    {val}
                                </span>
                            ))}
                            {displayTrend.length > 3 && (
                                <span className="text-gray-600">...</span>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div
                className={`absolute bottom-0 left-6 right-6 h-px bg-gradient-to-r ${color} opacity-0 group-hover:opacity-30 transition-opacity duration-500`}
            ></div>
        </div>
    );
};

export default StatsCard;

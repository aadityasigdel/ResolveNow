import React from "react";

const AdminStatCard = ({ label, value, gradientFrom = "#1E1B4B", gradientTo, children }) => {
  const gradientStyle = gradientTo 
    ? { background: `linear-gradient(135deg, ${gradientFrom}, ${gradientTo})` }
    : { backgroundColor: gradientFrom };

  return (
    <div
      className="p-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 min-h-[120px] flex flex-col justify-between"
      style={gradientStyle}
    >
      <p className="text-[#9CA3AF] text-sm md:text-base">{label}</p>
      <h3 className="text-xl md:text-2xl font-bold">{value}</h3>
      {children}
    </div>
  );
};

export default AdminStatCard;
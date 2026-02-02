import React from "react";

const StepCard = ({ number, title, text }) => {
    return (
        <div className="relative  bg-[#1E1B4B]  p-6 rounded-xl border border-gray-700 hover:border-yellow-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/10">
            <div className="absolute -top-3 -left-3 w-10 h-10 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 flex items-center justify-center font-bold text-white shadow-md">
                {number}
            </div>
            <h3 className="font-bold text-lg mb-3 mt-2 text-white">{title}</h3>
            <p className="text-gray-300 text-sm leading-relaxed">{text}</p>
        </div>
    );
};

export default StepCard;

import React from "react";

const Card = ({ icon: Icon, title, text }) => {
    return (
        <div className=" bg-[#1E1B4B]  p-6 rounded-xl border border-gray-700 hover:border-blue-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10">
            <div className="flex flex-col items-center text-center">
                <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 mb-4">
                    <Icon className="text-3xl text-blue-400" />
                </div>
                <h3 className="font-bold text-lg mb-3 text-white">{title}</h3>
                <p className="text-gray-300 text-sm leading-relaxed">{text}</p>
            </div>
        </div>
    );
};

export default Card;

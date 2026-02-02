import React from 'react';

const AuthHeader = ({ title, subtitle }) => {
    return (
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-4">{title}</h1>
            <p className="text-gray-400">{subtitle}</p>
        </div>
    );
};

export default AuthHeader;
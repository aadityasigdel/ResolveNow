import React from 'react';

const AuthHeader = ({ title, subtitle }) => {
    return (
        <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-semibold text-ink mb-4">{title}</h1>
            <p className="font-ui text-ink-soft">{subtitle}</p>
        </div>
    );
};

export default AuthHeader;

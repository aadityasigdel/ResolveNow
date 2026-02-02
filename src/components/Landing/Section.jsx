import React from "react";

const Section = ({ title, subtitle, children }) => {
    return (
        <section className="py-16 px-4 sm:px-6 bg-gray-950">
            <div className="max-w-6xl mx-auto">
                <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 text-white">
                    {title}
                </h2>

                {subtitle && (
                    <p className="text-gray-400 text-center mb-12 text-sm sm:text-base">
                        {subtitle}
                    </p>
                )}

                <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                    {children}
                </div>
            </div>
        </section>
    );
};

export default Section;

const Section = ({ id, title, subtitle, children }) => {
    return (
        <section id={id} className="py-16 md:py-20 px-6 bg-paper">
            <div className="max-w-6xl mx-auto">
                <div className="max-w-2xl mb-12">
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] mb-3 text-ink text-balance">
                        {title}
                    </h2>

                    {subtitle && (
                        <p className="font-ui text-ink-soft text-base leading-relaxed">
                            {subtitle}
                        </p>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {children}
                </div>
            </div>
        </section>
    );
};

export default Section;

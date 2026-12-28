const StepCard = ({ number, title, text }) => {
    return (
        <div className="bg-surface p-7 rounded-2xl border border-line hover:border-ink/30 transition-all duration-150 hover:-translate-y-0.5">
            <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-moss font-ui text-sm font-semibold text-paper tabular-nums mb-5">
                {number}
            </div>
            <h3 className="font-display font-semibold text-xl tracking-[-0.02em] mb-2.5 text-ink">
                {title}
            </h3>
            <p className="font-ui text-ink-soft text-sm leading-relaxed">
                {text}
            </p>
        </div>
    );
};

export default StepCard;

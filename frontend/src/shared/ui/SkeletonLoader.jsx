export default function SkeletonLoader({ className = "", ...props }) {
    return (
        <div
            role="status"
            aria-label="Loading"
            className={`bg-surface rounded-2xl p-6 mb-6 shadow-sm border border-line motion-safe:animate-pulse relative overflow-hidden ${className}`}
            {...props}
        >
            <div className="absolute inset-0 -translate-x-full motion-safe:animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-surface-dim/60 to-transparent z-10 motion-reduce:hidden" />
            <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-surface-dim" />
                    <div className="space-y-2">
                        <div className="h-4 w-32 bg-surface-dim rounded-full" />
                        <div className="h-3 w-24 bg-surface-dim/70 rounded-full" />
                    </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                    <div className="h-6 w-20 bg-surface-dim rounded-full" />
                    <div className="h-4 w-16 bg-surface-dim/70 rounded-full" />
                </div>
            </div>

            <div className="space-y-4 mb-6">
                <div className="h-6 w-3/4 bg-surface-dim rounded-full" />
                <div className="space-y-2">
                    <div className="h-4 w-full bg-surface-dim/70 rounded-full" />
                    <div className="h-4 w-full bg-surface-dim/70 rounded-full" />
                    <div className="h-4 w-2/3 bg-surface-dim/70 rounded-full" />
                </div>
            </div>

            <div className="flex items-center justify-between border-t border-line pt-4">
                <div className="flex gap-4">
                    <div className="h-8 w-20 bg-surface-dim rounded-full" />
                    <div className="h-8 w-20 bg-surface-dim rounded-full" />
                </div>
                <div className="h-8 w-8 bg-surface-dim rounded-full" />
            </div>
        </div>
    );
}

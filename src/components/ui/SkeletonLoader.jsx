export default function SkeletonLoader() {
    return (
        <div className="bg-[#1B1C4A] rounded-2xl p-6 mb-6 shadow-xl border border-white/5 animate-pulse relative overflow-hidden">
            {/* Shimmer Effect */}
            <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/5 to-transparent z-10" />

            {/* Header: Avatar and Meta */}
            <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/10" />
                    <div className="space-y-2">
                        <div className="h-4 w-32 bg-white/10 rounded-full" />
                        <div className="h-3 w-24 bg-white/5 rounded-full" />
                    </div>
                </div>
                
                {/* Right side icons/meta */}
                <div className="flex flex-col items-end gap-2">
                    <div className="h-6 w-20 bg-white/10 rounded-full" />
                    <div className="h-4 w-16 bg-white/5 rounded-full" />
                </div>
            </div>

            {/* Content Body */}
            <div className="space-y-4 mb-6">
                <div className="h-6 w-3/4 bg-white/10 rounded-full" />
                <div className="space-y-2">
                    <div className="h-4 w-full bg-white/5 rounded-full" />
                    <div className="h-4 w-full bg-white/5 rounded-full" />
                    <div className="h-4 w-2/3 bg-white/5 rounded-full" />
                </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="flex items-center justify-between border-t border-white/5 pt-4">
                <div className="flex gap-4">
                    <div className="h-8 w-20 bg-white/10 rounded-full" />
                    <div className="h-8 w-20 bg-white/10 rounded-full" />
                </div>
                <div className="h-8 w-8 bg-white/10 rounded-full" />
            </div>
        </div>
    );
}

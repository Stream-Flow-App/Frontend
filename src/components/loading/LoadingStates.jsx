// Loading state for audio player
export function AudioPlayerSkeleton() {
    return (
        <div className="glass-panel px-2 py-2 sm:px-4 lg:px-6 w-full rounded-2xl sm:rounded-3xl animate-shimmer bg-gradient-to-r from-surface-panel via-surface-border to-surface-panel bg-[length:1000px_100%]">
            <div className="flex flex-col space-y-2 sm:space-y-0 sm:flex-row sm:items-center sm:justify-between">

                {/* Song info skeleton */}
                <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/10 rounded-lg"></div>
                    <div className="min-w-0 flex-1">
                        <div className="h-3 sm:h-4 bg-white/10 rounded mb-1"></div>
                        <div className="h-2 sm:h-3 bg-white/10 rounded w-2/3"></div>
                    </div>
                </div>

                {/* Controls skeleton */}
                <div className="flex flex-col space-y-2 sm:space-y-1 flex-1 sm:max-w-md">
                    <div className="flex items-center justify-center space-x-2 sm:space-x-4">
                        {Array.from({ length: 5 }, (_, i) => (
                            <div key={i} className="w-8 h-8 sm:w-10 sm:h-10 bg-white/10 rounded-full"></div>
                        ))}
                    </div>
                    <div className="flex items-center space-x-2 sm:space-x-3 w-full">
                        <div className="w-8 sm:w-10 h-3 bg-white/10 rounded"></div>
                        <div className="flex-1 h-1 bg-white/10 rounded"></div>
                        <div className="w-8 sm:w-10 h-3 bg-white/10 rounded"></div>
                    </div>
                </div>

                {/* Right controls skeleton */}
                <div className="hidden sm:flex items-center space-x-2 w-32 lg:w-40 justify-end">
                    <div className="w-8 h-8 bg-white/10 rounded-full"></div>
                    <div className="w-8 h-8 bg-white/10 rounded-full"></div>
                    <div className="hidden md:block w-16 lg:w-24 h-1 bg-white/10 rounded"></div>
                </div>
            </div>
        </div>
    )
}

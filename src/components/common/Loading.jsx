import { Loader2 } from 'lucide-react'

const SIZES = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' }

export const Spinner = ({ size = 'md', className = '' }) => (
  <Loader2 aria-hidden="true" className={`${SIZES[size]} animate-spin text-purple-600 dark:text-purple-400 ${className}`} />
)

/** While a page or a part of it is on its way. */
export const PageLoader = ({ children = 'Loading...' }) => (
  <div role="status" className="flex flex-col items-center justify-center gap-4 min-h-[16rem]">
    <Spinner size="lg" />
    <p className="text-sm text-gray-600 dark:text-gray-400">{children}</p>
  </div>
)

const BONE = 'rounded-md bg-gray-200 dark:bg-white/10'

/** The place of song cards that are on their way. */
export const TilesLoader = ({ count = 6 }) => (
  <div role="status" aria-label="Loading songs" className="tiles">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className="tile animate-pulse">
        <div className={`${BONE} aspect-square mb-3 !rounded-xl`} />
        <div className={`${BONE} h-4 w-3/4 mb-2`} />
        <div className={`${BONE} h-3 w-1/2`} />
      </div>
    ))}
  </div>
)

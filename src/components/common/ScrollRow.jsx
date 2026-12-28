import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useDragScroll } from '../../hooks/useDragScroll'
import { IconButton } from './Button'

/** A row that scrolls sideways. The arrows only show when there is something to scroll to. */
export default function ScrollRow({ step = 300, className = 'gap-4', children }) {
  const row = useDragScroll()
  const [ends, setEnds] = useState({ left: false, right: false })

  const look = useCallback(() => {
    const { scrollLeft, clientWidth, scrollWidth } = row.current
    setEnds({ left: scrollLeft > 4, right: scrollLeft + clientWidth < scrollWidth - 4 })
  }, [row])
  useEffect(() => {
    look()
    window.addEventListener('resize', look)
    return () => window.removeEventListener('resize', look)
  }, [look, children])

  const go = (distance) => () => row.current.scrollBy({ left: distance, behavior: 'smooth' })
  return (
    <div className="relative flex items-center w-full">
      {ends.left && <IconButton kind="floating" label="Scroll left" icon={ChevronLeft} onClick={go(-step)} className="hidden sm:inline-flex absolute z-10 left-1" />}
      <div ref={row} onScroll={look} className={`flex overflow-x-auto scrollbar-hide -mx-1 px-1 py-1 w-full cursor-grab active:cursor-grabbing ${className}`}>{children}</div>
      {ends.right && <IconButton kind="floating" label="Scroll right" icon={ChevronRight} onClick={go(step)} className="hidden sm:inline-flex absolute z-10 right-1" />}
    </div>
  )
}

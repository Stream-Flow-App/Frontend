import { useEffect, useState } from 'react'

/** The width of a panel at the left edge that the mouse can drag wider or narrower. */
export const useResizableWidth = ({ start, min, max }) => {
  const [width, setWidth] = useState(start)
  const [isResizing, setIsResizing] = useState(false)

  useEffect(() => {
    if (!isResizing) return
    const move = (event) => setWidth(Math.min(max, Math.max(min, event.clientX)))
    const stop = () => setIsResizing(false)
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', stop)
    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', stop)
    }
  }, [isResizing, min, max])

  const startResizing = (event) => {
    event.preventDefault()
    setIsResizing(true)
  }
  return { width, isResizing, startResizing }
}

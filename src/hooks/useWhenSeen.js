import { useEffect, useRef } from 'react'

/** Calls onSeen when the element comes into view, and again whenever onSeen changes while it still is. */
export const useWhenSeen = (onSeen) => {
  const ref = useRef(null)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) onSeen() })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [onSeen])
  return ref
}

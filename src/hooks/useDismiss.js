import { useEffect, useRef } from 'react'

/** Calls onDismiss on a press outside of the element or on Escape, while it is open. Returns the ref for that element. */
export const useDismiss = (isOpen, onDismiss) => {
  const ref = useRef(null)
  const latest = useRef(onDismiss)
  useEffect(() => { latest.current = onDismiss })

  useEffect(() => {
    if (!isOpen) return
    const onPress = (event) => { if (!ref.current?.contains(event.target)) latest.current() }
    const onKey = (event) => { if (event.key === 'Escape') latest.current() }
    document.addEventListener('pointerdown', onPress)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPress)
      document.removeEventListener('keydown', onKey)
    }
  }, [isOpen])

  return ref
}

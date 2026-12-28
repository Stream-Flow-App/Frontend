import { useEffect, useRef } from 'react'

/** Listens for a window event (see utils/events) as long as the component is on the page. */
export const useWindowEvent = (name, handler) => {
  const latest = useRef(handler)
  useEffect(() => { latest.current = handler })
  useEffect(() => {
    const listen = (event) => latest.current(event)
    window.addEventListener(name, listen)
    return () => window.removeEventListener(name, listen)
  }, [name])
}

import { useEffect, useState } from 'react'

/** The value, once it has stopped changing for a moment. */
export const useDebounce = (value, wait = 300) => {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), wait)
    return () => clearTimeout(timer)
  }, [value, wait])
  return settled
}

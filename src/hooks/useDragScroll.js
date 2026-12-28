import { useEffect, useRef } from 'react'

/** Lets a mouse drag a sideways list, like a finger does. */
export const useDragScroll = () => {
  const ref = useRef(null)

  useEffect(() => {
    const list = ref.current
    let from = null // { x, scrollLeft } while the button is down
    const down = (event) => { from = { x: event.pageX, scrollLeft: list.scrollLeft } }
    const up = () => { from = null }
    const move = (event) => {
      if (!from) return
      event.preventDefault()
      list.scrollLeft = from.scrollLeft - (event.pageX - from.x) * 2
    }
    list.addEventListener('mousedown', down)
    list.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    return () => {
      list.removeEventListener('mousedown', down)
      list.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
  }, [])

  return ref
}

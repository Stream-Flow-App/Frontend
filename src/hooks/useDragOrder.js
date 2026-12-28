import { useEffect, useRef, useState } from 'react'

/**
 * Puts the rows of a list in another order by dragging one. onMove(from, to) gets the places.
 * `drag` is { from, to } meanwhile. Give listRef to the list and start(index) to a row's handle.
 */
export const useDragOrder = (onMove) => {
  const listRef = useRef(null)
  const latest = useRef(null) // { drag, onMove } for the listeners
  const [drag, setDrag] = useState(null)
  useEffect(() => { latest.current = { drag, onMove } })

  const isDragging = drag !== null
  useEffect(() => {
    if (!isDragging) return
    const move = (event) => {
      const rows = [...listRef.current.children]
      const under = rows.findIndex((row) => event.clientY < row.getBoundingClientRect().bottom)
      setDrag(({ from }) => ({ from, to: under === -1 ? rows.length - 1 : under }))
    }
    const drop = () => {
      const { drag: { from, to }, onMove: moveRow } = latest.current
      setDrag(null)
      moveRow(from, to)
    }
    const cancel = () => setDrag(null)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', drop)
    window.addEventListener('pointercancel', cancel)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', drop)
      window.removeEventListener('pointercancel', cancel)
    }
  }, [isDragging])

  return { listRef, drag, start: (index) => setDrag({ from: index, to: index }) }
}

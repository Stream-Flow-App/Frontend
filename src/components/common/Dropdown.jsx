import { useLayoutEffect, useRef, useState } from 'react'
import { useDismiss } from '../../hooks/useDismiss'

const SIDES = { below: 'top-full mt-2', above: 'bottom-full mb-2' }

/** Moves a menu that the page would cut off to the right, or below its button. */
const keepOnPage = (menu) => {
  const page = menu.closest('main')?.getBoundingClientRect()
  if (!page) return
  const box = menu.getBoundingClientRect()
  if (box.left < page.left + 8) menu.style.right = `${box.left - page.left - 8}px`
  if (box.top < page.top + 8) Object.assign(menu.style, { bottom: 'auto', top: '100%', margin: '0.5rem 0 0' })
}

function Menu({ side, onChoose, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => keepOnPage(ref.current), [])
  const onClick = (event) => {
    event.stopPropagation()
    if (event.target.closest('button, a')) onChoose()
  }
  return <div ref={ref} onClick={onClick} className={`menu absolute right-0 z-50 w-56 ${SIDES[side]}`}>{children}</div>
}

/**
 * A menu that opens from a button. It closes on a choice, a press outside or Escape.
 * `button` draws the button: button({ onClick, 'aria-expanded' }). The children are MenuItems (Button.jsx).
 */
export default function Dropdown({ button, side = 'below', className = '', children }) {
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)
  const ref = useDismiss(isOpen, close)
  const toggle = (event) => {
    event.stopPropagation()
    setIsOpen(!isOpen)
  }
  return (
    <div ref={ref} className={`relative ${className}`}>
      {button({ onClick: toggle, 'aria-expanded': isOpen })}
      {isOpen && <Menu side={side} onChoose={close}>{children}</Menu>}
    </div>
  )
}

export const MenuLine = () => <hr className="my-1 border-gray-200 dark:border-white/10" />

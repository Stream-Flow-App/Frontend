import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"

const WIDTHS = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-2xl" }

// Pop-ups that are open, the front one last. Escape closes only that one.
const open = []

/** The frame of every pop-up: centred, with a fixed title and buttons, and content that scrolls between them. */
export default function Modal({ title, subtitle, icon, size = "md", onClose, busy = false, closeOnBackdrop = false, footer, children }) {
  const panel = useRef(null)
  const close = useRef(null)

  useEffect(() => {
    close.current = busy ? null : onClose
  })

  useEffect(() => {
    const me = {}
    const before = document.activeElement
    open.push(me)
    if (!panel.current.contains(before)) panel.current.focus()

    const onKey = (e) => {
      if (e.key === "Escape" && open.at(-1) === me) close.current?.()
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      open.splice(open.indexOf(me), 1)
      before?.focus?.()
    }
  }, [])

  return createPortal(
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        e.stopPropagation()
        if (closeOnBackdrop && e.target === e.currentTarget) close.current?.()
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`w-full ${WIDTHS[size]} max-h-[90vh] flex flex-col overflow-hidden bg-white dark:bg-[#1c1c1c] text-gray-900 dark:text-white border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl focus:outline-none`}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-200 dark:border-white/10">
          {icon}
          <div className="flex-1 min-w-0">
            <h2 className="text-lg sm:text-xl font-bold leading-snug">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close"
            className="flex-shrink-0 w-10 h-10 -mr-2 flex items-center justify-center rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-gray-200 dark:border-white/10">{footer}</div>
        )}
      </div>
    </div>,
    document.body
  )
}

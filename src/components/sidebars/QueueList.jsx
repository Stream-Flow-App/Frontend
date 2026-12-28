import { useEffect, useRef, useState } from "react"
import { GripVertical, X } from "lucide-react"
import { smallImage } from "../../utils/smallImage"
import { useMusic } from "../../context/MusicContext"

const PLACEHOLDER = "https://placehold.co/48x48/EFEFEF/AAAAAA?text=Cover"

export default function QueueList() {
  const { state, dispatch } = useMusic()
  const { queue, queueIndex, isShuffled, repeatMode } = state
  const upcoming = queue.slice(queueIndex + 1)
  const listRef = useRef(null)
  const [drag, setDrag] = useState(null) // { from, to }: places in the list below
  const dragRef = useRef(null)

  const move = (from, to) => {
    if (from === to || to < 0 || to >= upcoming.length) return
    dispatch({ type: "MOVE_IN_QUEUE", payload: { from: queueIndex + 1 + from, to: queueIndex + 1 + to } })
  }

  const update = (value) => {
    dragRef.current = value
    setDrag(value)
  }

  const isDragging = drag !== null
  useEffect(() => {
    if (!isDragging) return
    const onMove = (e) => {
      const rows = [...listRef.current.children]
      const below = rows.findIndex((row) => e.clientY < row.getBoundingClientRect().bottom)
      update({ ...dragRef.current, to: below === -1 ? rows.length - 1 : below })
    }
    const onUp = () => {
      const { from, to } = dragRef.current
      update(null)
      move(from, to)
    }
    const onCancel = () => update(null)
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onCancel)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onCancel)
    }
  })

  const onHandleKey = (e, index) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    move(index, index + step)
  }

  const markOf = (index) => {
    if (!drag || drag.from === drag.to || index !== drag.to) return "border-transparent"
    return drag.to < drag.from ? "border-t-purple-500 border-b-transparent" : "border-b-purple-500 border-t-transparent"
  }

  const ending = isShuffled && queue.length > 1
    ? "Then the queue is shuffled again."
    : repeatMode === "all"
      ? `Then it starts again from "${queue[0]?.title}".`
      : null

  return (
    <section aria-label="Queue">
      <div className="flex items-center justify-between min-h-[44px]">
        <h4 className="font-medium">
          Next up {upcoming.length > 0 && <span className="text-sm text-gray-500 dark:text-gray-400">({upcoming.length})</span>}
        </h4>
        {upcoming.length > 0 && (
          <button
            onClick={() => dispatch({ type: "CLEAR_QUEUE" })}
            className="text-sm text-purple-700 dark:text-purple-300 hover:underline px-2 min-h-[44px]"
          >
            Clear
          </button>
        )}
      </div>

      <ul ref={listRef}>
        {upcoming.map((song, index) => (
          <li
            key={song.id}
            className={`flex items-center border-y-2 ${markOf(index)} ${drag?.from === index ? "opacity-40" : ""}`}
          >
            <button
              onPointerDown={(e) => {
                if (e.button !== 0) return
                update({ from: index, to: index })
              }}
              onKeyDown={(e) => onHandleKey(e, index)}
              className="touch-none cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 w-8 min-h-[44px] flex items-center justify-center flex-shrink-0"
              aria-label={`Move ${song.title}. Drag it, or use the up and down arrow keys`}
            >
              <GripVertical className="w-4 h-4" />
            </button>
            <button
              onClick={() => dispatch({ type: "PLAY_AT", payload: queueIndex + 1 + index })}
              className="flex items-center gap-3 flex-1 min-w-0 text-left rounded-lg p-1 hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label={`Play ${song.title} by ${song.artist}`}
            >
              <img src={smallImage(song.cover, 120) || PLACEHOLDER} alt="" loading="lazy" onError={(e) => { e.target.onerror = null; e.target.src = PLACEHOLDER }} className="w-10 h-10 rounded-md object-cover flex-shrink-0" />
              <span className="min-w-0">
                <span className="block text-sm font-medium truncate">{song.title}</span>
                <span className="block text-xs text-gray-600 dark:text-gray-400 truncate">{song.artist}</span>
              </span>
            </button>
            <button
              onClick={() => dispatch({ type: "REMOVE_FROM_QUEUE", payload: queueIndex + 1 + index })}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 w-10 min-h-[44px] flex items-center justify-center flex-shrink-0"
              aria-label={`Remove ${song.title} from the queue`}
            >
              <X className="w-4 h-4" />
            </button>
          </li>
        ))}
      </ul>

      <p className="text-sm text-gray-600 dark:text-gray-400 py-2">
        {upcoming.length === 0 && !ending && 'Nothing is waiting. Choose "Add to Queue" on any song.'}
        {ending}
      </p>
    </section>
  )
}

import { GripVertical, X } from 'lucide-react'
import { useMusic } from '../../context/useMusic'
import { useDragOrder } from '../../hooks/useDragOrder'
import { Button, IconButton } from '../common/Button'
import PickRow from '../common/PickRow'
import { RowCover } from '../common/Picture'
import { Note } from '../common/Text'

/** The line that shows where a dragged song will land. */
const markOf = (drag, index) => {
  if (!drag || drag.from === drag.to || index !== drag.to) return 'border-transparent'
  return drag.to < drag.from ? 'border-t-purple-500 border-b-transparent' : 'border-b-purple-500 border-t-transparent'
}

const endingOf = ({ queue, isShuffled, repeatMode }) => {
  if (isShuffled && queue.length > 1) return 'Then the queue is shuffled again.'
  return repeatMode === 'all' && queue.length > 0 ? `Then it starts again from "${queue[0].title}".` : null
}

export default function QueueList() {
  const { state, dispatch } = useMusic()
  const first = state.queueIndex + 1 // the place in the queue of the first row
  const upcoming = state.queue.slice(first)
  const ending = endingOf(state)

  const move = (from, to) => {
    if (from !== to && upcoming[to]) dispatch({ type: 'MOVE_IN_QUEUE', payload: { from: first + from, to: first + to } })
  }
  const { listRef, drag, start } = useDragOrder(move)
  const onHandleKey = (event, index) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key]
    if (!step) return
    event.preventDefault()
    move(index, index + step)
  }

  return (
    <section aria-label="Queue">
      <div className="flex items-center justify-between min-h-[44px]">
        <h3 className="text-base font-semibold">Next up {upcoming.length > 0 && `(${upcoming.length})`}</h3>
        {upcoming.length > 0 && <Button kind="text" onClick={() => dispatch({ type: 'CLEAR_QUEUE' })}>Clear</Button>}
      </div>

      <ul ref={listRef}>
        {upcoming.map((song, index) => (
          <li key={song.id} className={`flex items-center border-y-2 ${markOf(drag, index)} ${drag?.from === index ? 'opacity-40' : ''}`}>
            <button
              type="button"
              onPointerDown={(event) => { if (event.button === 0) start(index) }}
              onKeyDown={(event) => onHandleKey(event, index)}
              className="touch-none cursor-grab active:cursor-grabbing w-8 min-h-[44px] flex items-center justify-center flex-shrink-0 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              aria-label={`Move ${song.title}. Drag it, or use the up and down arrow keys`}
            >
              <GripVertical className="w-4 h-4" />
            </button>
            <PickRow
              picture={<RowCover of={song} />}
              title={song.title}
              note={song.artist}
              aria-label={`Play ${song.title} by ${song.artist}`}
              onClick={() => dispatch({ type: 'PLAY_AT', payload: first + index })}
              className="flex-1 min-w-0"
            />
            <IconButton label={`Remove ${song.title} from the queue`} title="Remove" icon={X} onClick={() => dispatch({ type: 'REMOVE_FROM_QUEUE', payload: first + index })} />
          </li>
        ))}
      </ul>

      <Note className="py-2">{ending || (upcoming.length === 0 && 'Nothing is waiting. Choose "Add to Queue" on any song.')}</Note>
    </section>
  )
}

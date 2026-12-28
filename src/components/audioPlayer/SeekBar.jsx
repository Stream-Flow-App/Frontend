import { useState } from 'react'
import { formatTime } from '../../utils/time'
import RangeSlider from '../common/RangeSlider'

const TIME = 'w-10 flex-shrink-0 text-xs tabular-nums text-gray-600 dark:text-gray-400 short:hidden'

export default function SeekBar({ currentTime, duration, onSeek }) {
  const [picked, setPicked] = useState(null) // while the person moves the line, the song goes on
  const time = picked ?? currentTime

  const finish = () => {
    if (picked === null) return
    onSeek(picked)
    setPicked(null)
  }

  return (
    <div className="flex items-center gap-2 sm:gap-3 w-full short:absolute short:inset-x-5 short:-top-3 short:w-auto">
      <span className={TIME}>{formatTime(time)}</span>
      <RangeSlider
        label="Place in the song"
        value={time}
        max={duration || 100}
        step="any"
        onChange={setPicked}
        onPointerUp={finish}
        onTouchEnd={finish}
        onKeyUp={finish}
        onBlur={finish}
        aria-valuetext={formatTime(time)}
        className="flex-1 min-w-0"
      />
      <span className={`${TIME} text-right`}>{formatTime(duration)}</span>
    </div>
  )
}

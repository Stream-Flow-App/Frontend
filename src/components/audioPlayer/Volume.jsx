import { Volume2, VolumeX } from 'lucide-react'
import { IconButton } from '../common/Button'
import RangeSlider from '../common/RangeSlider'

const AFTER_MUTE = 0.7

export default function Volume({ value, onChange }) {
  const isMuted = value === 0
  return (
    <div className="flex items-center gap-1 bar-lg:gap-2">
      <IconButton size="lg" label={isMuted ? 'Unmute' : 'Mute'} icon={isMuted ? VolumeX : Volume2} onClick={() => onChange(isMuted ? AFTER_MUTE : 0)} />
      <RangeSlider label="Volume" value={value} max={1} step={0.1} onChange={onChange} className="hidden bar-md:block w-16 bar-lg:w-24" />
    </div>
  )
}

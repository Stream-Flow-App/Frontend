import { useState } from 'react'
import { ListMusic, Upload } from 'lucide-react'
import { Button } from '../common/Button'
import AlbumModal from '../uploads/AlbumModal'
import SongModal from '../uploads/SongModal'

export default function ArtistActions() {
  const [open, setOpen] = useState(null) // 'song' or 'album'
  const close = () => setOpen(null)
  return (
    <div className="flex-shrink-0 py-4 space-y-3 border-t border-gray-200 dark:border-white/10">
      <Button full size="lg" icon={Upload} onClick={() => setOpen('song')}>Upload Song</Button>
      <Button full size="lg" kind="secondary" icon={ListMusic} onClick={() => setOpen('album')}>Create Album</Button>
      {open === 'song' && <SongModal onClose={close} />}
      {open === 'album' && <AlbumModal onClose={close} />}
    </div>
  )
}

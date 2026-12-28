import { songsIn } from '../../utils/libraryUtils'
import { count } from '../../utils/text'
import ConfirmModal from '../common/ConfirmModal'

const whatHappens = (playlist, isCopy) => {
  if (!isCopy) return `This cannot be undone. The playlist has ${count(songsIn(playlist).count, 'song')}; the songs themselves stay on StreamFlow.`
  if (playlist.isSavedAlbum) return 'It leaves your library. You can save the album again any time.'
  return 'Your saved copy goes, with any changes you made to it. The original stays.'
}

/** Asks before a playlist, or my saved copy of one, goes. */
export default function RemovePlaylistModal({ playlist, isCopy, onConfirm, onClose }) {
  const word = isCopy ? 'Remove' : 'Delete'
  return (
    <ConfirmModal title={isCopy ? 'Remove from Library' : 'Delete Playlist'} confirmText={word} onConfirm={onConfirm} onClose={onClose}>
      {word} <b>{playlist.name}</b>? {whatHappens(playlist, isCopy)}
    </ConfirmModal>
  )
}

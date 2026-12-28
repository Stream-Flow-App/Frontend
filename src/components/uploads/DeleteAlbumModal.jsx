import { deleteAlbum } from '../../api/albums'
import { tellLibraryChanged } from '../../utils/events'
import { idOf } from '../../utils/idOf'
import { reasonOf } from '../../utils/libraryUtils'
import { showErrorToast, showSuccessToast } from '../../utils/toast'
import ConfirmModal from '../common/ConfirmModal'

/** Asks before an album of mine goes, and deletes it. */
export default function DeleteAlbumModal({ album, onDeleted, onClose }) {
  const confirm = async () => {
    try {
      await deleteAlbum(idOf(album))
      showSuccessToast('Album deleted successfully')
      tellLibraryChanged()
      onDeleted()
    } catch (error) {
      showErrorToast(reasonOf(error, 'Failed to delete album'))
      onClose()
    }
  }
  return (
    <ConfirmModal title="Delete Album" confirmText="Delete" onConfirm={confirm} onClose={onClose}>
      Delete <b>{album.name}</b>? This cannot be undone. The songs themselves stay in your uploads.
    </ConfirmModal>
  )
}

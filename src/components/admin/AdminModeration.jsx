import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, Edit2, PlayCircle, XCircle } from 'lucide-react'
import { fetchPendingAlbums, fetchPendingSongs, reviewAlbum, reviewSong } from '../../api/admin'
import { useLoad } from '../../hooks/useLoad'
import { usePlaySong } from '../../hooks/usePlaySong'
import { useWindowEvent } from '../../hooks/useWindowEvent'
import { LIBRARY_CHANGED } from '../../utils/events'
import { idOf } from '../../utils/idOf'
import { reasonOf, songsIn } from '../../utils/libraryUtils'
import { capitalize, count } from '../../utils/text'
import { showErrorToast, showSuccessToast } from '../../utils/toast'
import { Badge } from '../common/Badge'
import { Button, Tabs } from '../common/Button'
import ConfirmModal from '../common/ConfirmModal'
import { PageLoader } from '../common/Loading'
import { Cover } from '../common/Picture'
import { EmptyState, ErrorState } from '../common/States'
import { Note, SectionTitle } from '../common/Text'
import AlbumModal from '../uploads/AlbumModal'
import SongModal from '../uploads/SongModal'

/** What differs between the two things that wait for review. */
const KINDS = {
  songs: {
    word: 'song',
    review: reviewSong,
    title: (song) => song.title,
    note: (song) => `${song.artist} · Uploaded by ${song.uploadedBy?.username || 'Unknown'}`,
    badges: (song) => [song.genre, song.category],
    Editor: ({ item, onClose }) => <SongModal song={item} canDelete={false} onClose={onClose} />,
  },
  albums: {
    word: 'album',
    review: reviewAlbum,
    title: (album) => album.name,
    note: (album) => `Uploaded by ${album.owner?.username || 'Unknown'}`,
    badges: (album) => [album.isEdit ? 'Edit of a public album' : 'New album', count(songsIn(album).count, 'track')],
    Editor: ({ item, onClose }) => <AlbumModal album={item} canDelete={false} onClose={onClose} />,
  },
}

const loadPending = async () => {
  const [songs, albums] = await Promise.all([fetchPendingSongs(), fetchPendingAlbums()])
  return { songs, albums }
}

const Item = ({ item, kind, isBusy, onListen, onEdit, onApprove, onReject }) => (
  <article className="panel p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
    <div className="flex items-center gap-4 min-w-0">
      <Cover of={item} width={160} className="w-16 h-16 rounded-lg flex-shrink-0" />
      <div className="min-w-0">
        <h3 className="font-sans font-semibold tracking-normal truncate">{kind.title(item)}</h3>
        <Note className="truncate">{kind.note(item)}</Note>
        <div className="flex flex-wrap gap-2 mt-2">{kind.badges(item).filter(Boolean).map((text) => <Badge key={text}>{capitalize(text)}</Badge>)}</div>
      </div>
    </div>
    <div className="grid grid-cols-2 sm:flex items-center gap-2 flex-shrink-0">
      <Button kind="secondary" size="sm" icon={Edit2} onClick={onEdit} disabled={isBusy}>Edit</Button>
      {onListen && <Button kind="secondary" size="sm" icon={PlayCircle} onClick={onListen}>Listen</Button>}
      <Button size="sm" icon={CheckCircle2} onClick={onApprove} disabled={isBusy}>Approve</Button>
      <Button kind="dangerSoft" size="sm" icon={XCircle} onClick={onReject} disabled={isBusy}>Reject</Button>
    </div>
  </article>
)

export default function AdminModeration() {
  const [params, setParams] = useSearchParams()
  // The list stays on screen while it is read again, so an open edit form stays open too
  const { data: pending, error, reload } = useLoad(loadPending, 'The queue could not be loaded.')
  useWindowEvent(LIBRARY_CHANGED, reload)
  const [editing, setEditing] = useState(null)
  const [rejecting, setRejecting] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const playSong = usePlaySong()

  const view = params.get('view') === 'albums' ? 'albums' : 'songs'
  const kind = KINDS[view]
  if (error) return <ErrorState onRetry={reload}>{error}</ErrorState>
  if (!pending) return <PageLoader />

  const answer = async (item, status, reason) => {
    setBusyId(idOf(item))
    try {
      await kind.review(idOf(item), status, reason)
      showSuccessToast(`${capitalize(kind.word)} ${status}`)
    } catch (problem) {
      showErrorToast(reasonOf(problem, `Failed to review the ${kind.word}`))
    }
    await reload() // somebody else may have answered it
    setBusyId(null)
  }
  const reject = (reason) => {
    setRejecting(null)
    return answer(rejecting, 'rejected', reason)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <SectionTitle className="">Moderation Queue</SectionTitle>
        <Tabs
          label="What to review"
          items={Object.keys(KINDS).map((id) => ({ id, label: `${capitalize(id)} (${pending[id].length})` }))}
          value={view}
          onChange={(id) => setParams({ tab: 'moderation', ...(id === 'albums' && { view: id }) })}
          className="self-start"
        />
      </div>

      {pending[view].length === 0 ? <EmptyState icon={CheckCircle2} tone="green" title="All caught up!">There are no {view} to review.</EmptyState> : (
        <div className="space-y-4">
          {pending[view].map((item) => (
            <Item
              key={idOf(item)}
              item={item}
              kind={kind}
              isBusy={busyId === idOf(item)}
              onListen={view === 'songs' && (() => playSong(item))}
              onEdit={() => setEditing(item)}
              onApprove={() => answer(item, 'approved')}
              onReject={() => setRejecting(item)}
            />
          ))}
        </div>
      )}

      {rejecting && (
        <ConfirmModal title={`Reject ${capitalize(kind.word)}`} confirmText="Reject" askReason onConfirm={reject} onClose={() => setRejecting(null)}>
          Reject <b>{kind.title(rejecting)}</b>? The artist gets a message.
        </ConfirmModal>
      )}
      {editing && <kind.Editor item={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

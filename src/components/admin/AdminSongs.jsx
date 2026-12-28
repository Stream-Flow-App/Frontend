import { useState } from 'react'
import { Music, Trash2 } from 'lucide-react'
import { deleteAnySong, fetchAllSongs } from '../../api/admin'
import { useLoad } from '../../hooks/useLoad'
import { usePlaySong } from '../../hooks/usePlaySong'
import { idOf, isSame } from '../../utils/idOf'
import { reasonOf } from '../../utils/libraryUtils'
import { showErrorToast, showSuccessToast } from '../../utils/toast'
import { Badge, StatusBadge } from '../common/Badge'
import { IconButton } from '../common/Button'
import ConfirmModal from '../common/ConfirmModal'
import DataTable, { PlayCover, RowTitle } from '../common/DataTable'
import { PageLoader } from '../common/Loading'
import Pager from '../common/Pager'
import { EmptyState, ErrorState } from '../common/States'
import ListHeader from './ListHeader'

const PER_PAGE = 10

const loadNewestFirst = async () => (await fetchAllSongs()).reverse()
const matches = (song, text) => [song.title, song.artist, song.genre, song.uploadedBy?.username].some((value) => value?.toLowerCase().includes(text))

export default function AdminSongs() {
  const { data: songs, setData: setSongs, error, reload } = useLoad(loadNewestFirst, 'The songs could not be loaded.')
  const [search, setSearch] = useState('')
  const [wantedPage, setPage] = useState(1)
  const [deleting, setDeleting] = useState(null)
  const playSong = usePlaySong()
  if (error) return <ErrorState onRetry={reload}>{error}</ErrorState>
  if (!songs) return <PageLoader />

  const text = search.trim().toLowerCase()
  const found = songs.filter((song) => matches(song, text))
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE))
  const page = Math.min(wantedPage, pages) // deleting the last song of a page steps back
  const find = (next) => {
    setSearch(next)
    setPage(1)
  }

  const confirmDelete = async (reason) => {
    try {
      await deleteAnySong(idOf(deleting), reason)
      showSuccessToast('Song deleted')
      setSongs(songs.filter((song) => !isSame(song, deleting)))
    } catch (problem) {
      showErrorToast(reasonOf(problem, 'Failed to delete the song'))
    }
    setDeleting(null)
  }

  return (
    <div className="space-y-6">
      <ListHeader title="Manage Audio Tracks" total={found.length} searchLabel="Search songs" search={search} onSearch={find} />
      {found.length === 0 ? <EmptyState icon={Music} title="No songs">{text ? 'No song matches your search.' : 'Nobody has uploaded a song yet.'}</EmptyState> : (
        <DataTable
          label="Audio tracks"
          rows={found.slice((page - 1) * PER_PAGE, page * PER_PAGE)}
          keyOf={idOf}
          columns={[
            {
              head: 'Song', main: true, width: 'w-[36%]',
              cell: (song) => (
                <RowTitle
                  picture={<PlayCover song={song} onPlay={() => playSong(song)} />}
                  title={song.title}
                  note={<>{song.artist}{song.uploadedBy?.username && <span className="md:hidden"> · by {song.uploadedBy.username}</span>}</>}
                />
              ),
            },
            { head: 'Uploaded by', phone: 'hide', cell: (song) => <span className="block truncate">{song.uploadedBy?.username || 'Unknown'}</span> },
            { head: 'Genre', phone: 'hide', cell: (song) => <span className="block truncate capitalize">{song.genre || '–'}</span> },
            { head: 'Status', width: 'w-32', cell: (song) => <span className="flex flex-col items-start gap-1"><StatusBadge status={song.status} />{song.isPrivate && <Badge>Private</Badge>}</span> },
            { head: 'Delete', right: true, width: 'w-20', cell: (song) => <IconButton kind="warn" icon={Trash2} label={`Delete ${song.title}`} title="Delete Audio" onClick={() => setDeleting(song)} /> },
          ]}
        />
      )}
      <Pager page={page} pages={pages} onPage={setPage} />

      {deleting && (
        <ConfirmModal title="Delete Audio Track" confirmText="Delete" askReason onConfirm={confirmDelete} onClose={() => setDeleting(null)}>
          Delete <b>{deleting.title}</b>? This is permanent and removes it from every playlist and album.
        </ConfirmModal>
      )}
    </div>
  )
}

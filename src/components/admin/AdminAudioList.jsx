import { useCallback, useEffect, useState } from 'react';
import { fetchAdminAudios, deleteAdminAudio, problemOf } from '../../utils/adminApiUtils';
import { Trash2, Play, Search } from 'lucide-react';
import { onCoverError, smallImage } from '../../utils/smallImage';
import { showErrorToast, showSuccessToast } from '../../utils/toastUtils';
import { useMusic } from '../../context/MusicContext';
import ConfirmModal from '../common/ConfirmModal';
import { Empty, Failed, Loading, Pager } from './AdminParts';

const PER_PAGE = 10;
const STATUS = {
  approved: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  rejected: 'bg-red-500/10 text-red-700 dark:text-red-400',
  pending: 'bg-yellow-500/10 text-yellow-800 dark:text-yellow-400',
};

export default function AdminAudioList() {
  const [songs, setSongs] = useState(null);
  const [failed, setFailed] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [wantedPage, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { playSong } = useMusic();

  const load = useCallback(async () => {
    try {
      setFailed(false);
      setSongs((await fetchAdminAudios()).audios.reverse()); // newest first
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const handleDelete = async (reason) => {
    setBusy(true);
    try {
      await deleteAdminAudio(deleting._id, reason);
      showSuccessToast('Song deleted');
      setSongs((all) => all.filter((s) => s._id !== deleting._id));
    } catch (err) {
      showErrorToast(problemOf(err, 'Failed to delete the song'));
    } finally {
      setBusy(false);
      setDeleting(null);
    }
  };

  if (failed) return <Failed onRetry={load}>The songs could not be loaded.</Failed>;
  if (!songs) return <Loading />;

  const text = search.trim().toLowerCase();
  const found = songs.filter((s) => [s.title, s.artist, s.genre, s.uploadedBy?.username].some((v) => v?.toLowerCase().includes(text)));
  const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const page = Math.min(wantedPage, pages); // deleting the last song of a page steps back

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Manage Audio Tracks <span className="font-normal text-gray-600 dark:text-gray-400">({found.length})</span></h2>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={16} />
          <input type="text" aria-label="Search songs" placeholder="Search songs..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="field !pl-10" />
        </div>
      </div>

      {found.length === 0 ? <Empty title="No songs">{text ? 'No song matches your search.' : 'Nobody has uploaded a song yet.'}</Empty> : (
        <ul className="panel divide-y divide-gray-200 dark:divide-white/10">
          {found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((song) => (
            <li key={song._id} className="flex items-center gap-3 sm:gap-4 p-3 sm:px-4">
              <button onClick={() => playSong(song)} aria-label={`Play ${song.title}`} className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                <img src={smallImage(song.cover, 120)} onError={onCoverError} alt="" className="w-full h-full object-cover" />
                <span className="absolute inset-0 bg-black/40 flex items-center justify-center"><Play className="text-white" size={18} fill="currentColor" /></span>
              </button>
              <div className="flex-1 min-w-0 md:grid md:grid-cols-[2fr_1fr] md:items-center md:gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{song.title}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{song.artist}{song.uploadedBy?.username && ` · by ${song.uploadedBy.username}`}</p>
                </div>
                <p className="hidden md:block text-sm text-gray-600 dark:text-gray-400 capitalize truncate">{song.genre}</p>
              </div>
              <div className="flex flex-col sm:flex-row items-end sm:items-center sm:justify-end gap-1 sm:gap-2 flex-shrink-0 sm:min-w-[9.5rem]">
                {song.isPrivate && <span className="badge bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300">Private</span>}
                <span className={`badge capitalize ${STATUS[song.status] || STATUS.pending}`}>{song.status}</span>
              </div>
              <button onClick={() => setDeleting(song)} title="Delete Audio" aria-label={`Delete ${song.title}`} className="w-10 h-10 flex items-center justify-center flex-shrink-0 rounded-full text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors">
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Pager page={page} pages={pages} onPage={setPage} />

      <ConfirmModal
        isOpen={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        title="Delete Audio Track"
        message={<>Delete <b>{deleting?.title}</b>? This is permanent and removes it from every playlist and album.</>}
        confirmText="Delete"
        isLoading={busy}
        askReason
      />
    </div>
  );
}

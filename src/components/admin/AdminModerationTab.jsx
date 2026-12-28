import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchPendingAudios, updateAudioStatus, fetchPendingAlbums, updateAlbumStatus, problemOf } from '../../utils/adminApiUtils';
import { CheckCircle, XCircle, PlayCircle, Edit2 } from 'lucide-react';
import { NO_COVER, onCoverError, smallImage } from '../../utils/smallImage';
import { showErrorToast, showSuccessToast } from '../../utils/toastUtils';
import { useMusic } from '../../context/MusicContext';
import UploadModal from '../uploads/UploadModal';
import EditAlbumModal from '../uploads/EditAlbumModal';
import ConfirmModal from '../common/ConfirmModal';
import { Empty, Failed, Loading } from './AdminParts';
import { Button, Tabs } from '../common/Button';

export default function AdminModerationTab() {
  const [pending, setPending] = useState(null); // { songs, albums }
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [busy, setBusy] = useState(null); // the id that is being answered
  const [params, setParams] = useSearchParams();
  const { playSong } = useMusic();
  const isAudioView = params.get('view') !== 'albums';

  // The list stays on screen while it is read again, so an open edit form stays open too
  const load = useCallback(async () => {
    try {
      const [songs, albums] = await Promise.all([fetchPendingAudios(), fetchPendingAlbums()]);
      setPending({ songs: songs.audios, albums: albums.albums });
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
    window.addEventListener('songUploaded', load);
    return () => window.removeEventListener('songUploaded', load);
  }, [load]);

  const answer = async (item, status, reason) => {
    setBusy(item._id);
    try {
      await (isAudioView ? updateAudioStatus : updateAlbumStatus)(item._id, status, reason);
      showSuccessToast(`${isAudioView ? 'Song' : 'Album'} ${status}`);
    } catch (err) {
      showErrorToast(problemOf(err, `Failed to review the ${isAudioView ? 'song' : 'album'}`));
    }
    await load(); // somebody else may have answered it
    setBusy(null);
  };

  const handleReject = (reason) => {
    setRejecting(null);
    return answer(rejecting, 'rejected', reason);
  };

  if (failed) return <Failed onRetry={load}>The queue could not be loaded.</Failed>;
  if (!pending) return <Loading />;

  const items = isAudioView ? pending.songs : pending.albums;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Moderation Queue</h2>
        <Tabs
          label="What to review"
          items={[{ id: 'songs', label: `Songs (${pending.songs.length})` }, { id: 'albums', label: `Albums (${pending.albums.length})` }]}
          value={isAudioView ? 'songs' : 'albums'}
          onChange={(id) => setParams(id === 'songs' ? { tab: 'moderation' } : { tab: 'moderation', view: 'albums' })}
        />
      </div>

      {items.length === 0 ? (
        <Empty title="All caught up!">There are no {isAudioView ? 'songs' : 'albums'} to review.</Empty>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {items.map((item) => (
            <div key={item._id} className="panel p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="flex items-center gap-4 xl:flex-1 min-w-0">
                <img
                  src={item.cover && item.cover !== 'No Cover' ? smallImage(item.cover, 160) : NO_COVER}
                  onError={onCoverError}
                  alt=""
                  className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white truncate">{item.title || item.name}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm truncate">
                    {isAudioView && `${item.artist} · `}Uploaded by {(isAudioView ? item.uploadedBy : item.owner)?.username || 'Unknown'}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {(isAudioView ? [item.genre, item.category] : [item.isEdit ? 'Edit of a public album' : 'New album', `${item.audio?.length || 0} ${item.audio?.length === 1 ? 'track' : 'tracks'}`])
                      .filter(Boolean).map((text) => (
                        <span key={text} className="badge bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 capitalize">{text}</span>
                      ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2 flex-shrink-0">
                <Button kind="secondary" size="sm" icon={Edit2} onClick={() => setEditing(item)} disabled={busy === item._id}>Edit</Button>
                {isAudioView && <Button kind="secondary" size="sm" icon={PlayCircle} onClick={() => playSong(item)}>Listen</Button>}
                <Button size="sm" icon={CheckCircle} onClick={() => answer(item, 'approved')} disabled={busy === item._id}>Approve</Button>
                <Button kind="dangerSoft" size="sm" icon={XCircle} onClick={() => setRejecting(item)} disabled={busy === item._id}>Reject</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={!!rejecting}
        onClose={() => setRejecting(null)}
        onConfirm={handleReject}
        title={isAudioView ? 'Reject Song' : 'Reject Album'}
        message={<>Reject <b>{rejecting?.title || rejecting?.name}</b>? The artist gets a message.</>}
        confirmText="Reject"
        askReason
      />

      {editing && (isAudioView
        ? <UploadModal onClose={() => setEditing(null)} editSong={editing} canDelete={false} />
        : <EditAlbumModal onClose={() => setEditing(null)} editAlbum={editing} canDelete={false} />)}
    </div>
  );
}

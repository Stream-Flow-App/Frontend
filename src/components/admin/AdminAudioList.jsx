import React, { useState, useEffect } from 'react';
import { fetchAdminAudios, deleteAdminAudio, problemOf } from '../../utils/adminApiUtils';
import { Trash2, PlayCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { onCoverError } from '../../utils/smallImage';
import { PuffLoader } from 'react-spinners';
import { showErrorToast, showSuccessToast } from '../../utils/toastUtils';
import { useMusic } from '../../context/MusicContext';
import ConfirmModal from '../common/ConfirmModal';

export default function AdminAudioList() {
  const [audios, setAudios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingAudio, setDeletingAudio] = useState(null);
  const [page, setPage] = useState(1);
  const limit = 10;
  const { playSong } = useMusic();

  useEffect(() => {
    loadAudios();
  }, []);

  const loadAudios = async () => {
    try {
      setLoading(true);
      const data = await fetchAdminAudios();
      setAudios(data.audios || []);
    } catch {
      showErrorToast('Failed to load audio tracks');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (reason) => {
    if (!deletingAudio) return;
    try {
      await deleteAdminAudio(deletingAudio._id, reason);
      showSuccessToast('Audio deleted successfully');
      setAudios(audios.filter((a) => a._id !== deletingAudio._id));
    } catch (err) {
      showErrorToast(problemOf(err, 'Failed to delete audio'));
    } finally {
      setDeletingAudio(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <PuffLoader color="#8b5cf6" size={40} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Manage Audio Tracks</h2>
        <span className="bg-purple-600/20 text-purple-700 dark:text-purple-400 px-3 py-1 rounded-full text-sm font-medium border border-purple-500/20">
          {audios.length} Tracks Total
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 shadow-sm dark:shadow-none">
        <table className="w-full text-left text-sm text-gray-700 dark:text-gray-300 whitespace-nowrap">
          <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-500 dark:text-gray-400 font-medium">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Singer</th>
              <th className="px-4 py-3">Genre</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
            {audios.slice((page - 1) * limit, page * limit).map((audio) => (
              <tr key={audio._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group">
                <td className="px-4 py-3"><div className="flex items-center space-x-3">
                  <div className="relative w-10 h-10 rounded-md overflow-hidden flex-shrink-0 border border-gray-200 dark:border-gray-700">
                    <img
                      src={audio.coverImageUrl ? (audio.coverImageUrl.startsWith('/uploads/') ? `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}${audio.coverImageUrl}` : audio.coverImageUrl) : '/cover.svg'}
                      onError={onCoverError}
                      alt={audio.title}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => playSong({ id: audio._id, ...audio })}
                      className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <PlayCircle className="text-white" size={20} />
                    </button>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">{audio.title}</span>
                </div></td>
                <td className="px-4 py-3">{audio.singer}</td>
                <td className="px-4 py-3 capitalize">{audio.genre}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <span
                      className={`px-2 py-1 rounded-md text-xs font-medium w-fit ${
                        audio.isPrivate
                          ? 'bg-yellow-500/10 text-yellow-800 dark:text-yellow-400 border border-yellow-500/20'
                          : 'bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20'
                      }`}
                    >
                      {audio.isPrivate ? 'Private' : 'Public'}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-md text-xs font-medium w-fit ${
                        audio.status === 'approved'
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
                          : audio.status === 'rejected'
                          ? 'bg-red-500/10 text-red-700 dark:text-red-400 border border-red-500/20'
                          : 'bg-yellow-500/10 text-yellow-800 dark:text-yellow-400 border border-yellow-500/20'
                      }`}
                    >
                      {audio.status ? audio.status.charAt(0).toUpperCase() + audio.status.slice(1) : 'Pending'}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => setDeletingAudio(audio)}
                    className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                    title="Delete Audio"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {Math.ceil(audios.length / limit) > 1 && (
        <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-xl p-4 mt-4">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Showing Page {page} of {Math.ceil(audios.length / limit)}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className="p-2 rounded-lg bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => setPage((prev) => Math.min(prev + 1, Math.ceil(audios.length / limit)))}
              disabled={page === Math.ceil(audios.length / limit)}
              className="p-2 rounded-lg bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deletingAudio}
        onClose={() => setDeletingAudio(null)}
        onConfirm={handleDelete}
        title="Delete Audio Track"
        message={<>Delete <b>{deletingAudio?.title}</b>? This is permanent and removes it from every playlist and album.</>}
        confirmText="Delete"
        askReason
      />
    </div>
  );
}

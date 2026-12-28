import { useRef, useState } from 'react';
import { Check, Search, Upload } from 'lucide-react';
import { NO_COVER, onCoverError, smallImage } from '../../utils/smallImage';

const idOf = (track) => (track.id || track._id)?.toString();

/** The form that creating and editing an album share. Its submit button lives in the pop-up's footer. */
export default function AlbumFields({ formData, setFormData, busy, coverPreview, onCoverChange, tracks, selectedIds, onToggle, tracksHint, onSubmit }) {
  const coverInput = useRef(null);
  const [query, setQuery] = useState('');
  const wanted = query.trim().toLowerCase();
  const shown = tracks.filter((t) => t.title?.toLowerCase().includes(wanted) || t.genre?.toLowerCase().includes(wanted));

  return (
    <form id="album-form" onSubmit={onSubmit} className="space-y-5">
      <div className="flex items-center gap-4">
        <img src={coverPreview || NO_COVER} onError={onCoverError} alt="" className="w-24 h-24 rounded-xl object-cover flex-shrink-0" />
        <div className="min-w-0">
          <p className="text-sm font-medium">Album Cover</p>
          <p className="mt-0.5 mb-3 text-xs text-gray-600 dark:text-gray-400">Optional. Without one, the cover of the last track is used.</p>
          <button type="button" onClick={() => coverInput.current?.click()} disabled={busy} className="btn-secondary !px-4 !py-2 inline-flex items-center gap-2">
            <Upload className="w-4 h-4" /> {coverPreview ? 'Change Cover' : 'Choose Cover'}
          </button>
          <input type="file" ref={coverInput} onChange={onCoverChange} accept="image/*" className="hidden" />
        </div>
      </div>

      <label className="block">
        <span className="field-label">Album Title *</span>
        <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} disabled={busy} placeholder="Album title" className="field" required />
      </label>

      <label className="block">
        <span className="field-label">Description</span>
        <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} disabled={busy} rows={3} placeholder="About this album" className="field" />
      </label>

      <div>
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Tracks * <span className="font-normal text-gray-600 dark:text-gray-400">({selectedIds.length} selected)</span></p>
        <p className="mt-0.5 mb-3 text-xs text-gray-600 dark:text-gray-400">{tracksHint}</p>

        {tracks.length === 0 ? (
          <p className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl text-purple-700 dark:text-purple-300 text-sm text-center">
            You haven't uploaded any tracks yet. Please use the "Upload Song" button first.
          </p>
        ) : (
          <>
            <div className="relative mb-3">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} aria-label="Search tracks" placeholder="Search tracks" className="field !pl-10" />
            </div>
            {shown.length === 0 && <p className="py-4 text-gray-600 dark:text-gray-400 text-sm text-center">No tracks match your search.</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {shown.map((track) => {
                const on = selectedIds.includes(idOf(track));
                return (
                  <button
                    key={idOf(track)}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    disabled={busy}
                    onClick={() => onToggle(idOf(track))}
                    className={`flex items-center gap-3 p-2 rounded-xl border text-left transition-colors ${on ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 'border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5'}`}
                  >
                    <img src={smallImage(track.cover || track.coverImageUrl, 120) || NO_COVER} onError={onCoverError} alt="" className="w-11 h-11 rounded-lg object-cover flex-shrink-0" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-semibold truncate" title={track.title}>{track.title}</span>
                      <span className="block text-xs text-gray-600 dark:text-gray-400 truncate">{track.genre}{track.status === 'pending' && ' · Pending'}</span>
                    </span>
                    <span className={`w-5 h-5 mr-1 rounded-full border flex items-center justify-center flex-shrink-0 ${on ? 'bg-purple-600 border-purple-600 text-white' : 'border-gray-400 dark:border-gray-500'}`}>
                      {on && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </form>
  );
}

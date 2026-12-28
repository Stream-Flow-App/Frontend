import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal';
import AlbumFields from './AlbumFields';
import { authApi } from '../../utils/authUtils';
import { showErrorToast, showSuccessToast } from '../../utils/toastUtils';

import ConfirmModal from '../common/ConfirmModal';
import { deleteAlbumAPI } from '../../utils/albumUtils';
import { descriptionOf } from '../../utils/libraryUtils';

export default function EditAlbumModal({ onClose, editAlbum, canDelete = true }) {
  const [formData, setFormData] = useState({ 
    name: editAlbum?.name || '', 
    description: descriptionOf(editAlbum)
  });
  const [existingTracks, setExistingTracks] = useState(editAlbum?.audio || []);
  const [selectedExistingTrackIds, setSelectedExistingTrackIds] = useState(
    (editAlbum?.audio || []).map(t => (t._id || t.id)?.toString()).filter(Boolean)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [selectedCover, setSelectedCover] = useState(null);
  const [coverPreview, setCoverPreview] = useState(editAlbum?.cover && editAlbum.cover !== 'No Cover' ? editAlbum.cover : null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    // For editing an album, we just show the tracks that are already in it.
    // If the admin is editing, we don't necessarily want to pull all the artist's tracks,
    // just let them remove existing ones.
    setExistingTracks(editAlbum?.audio || []);
  }, [editAlbum]);

  const toggleExistingTrack = (id) => {
    const strId = id?.toString();
    setSelectedExistingTrackIds(prev =>
      prev.includes(strId) ? prev.filter(tid => tid !== strId) : [...prev, strId]
    );
  };

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith("image/")) {
        setSelectedCover(file);
        setCoverPreview(URL.createObjectURL(file));
      } else {
        showErrorToast("Please select a valid image file");
      }
    }
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      return showErrorToast("Album name is required.");
    }
    if (selectedExistingTrackIds.length === 0) {
      return showErrorToast("Please select at least one track.");
    }

    setIsSubmitting(true);
    try {
      let allTrackIds = selectedExistingTrackIds.map(id => id?.toString()).filter(Boolean);

      setStatusText('Updating album...');
      const data = new FormData();
      data.append('name', formData.name);
      data.append('description', formData.description);
      allTrackIds.forEach(id => data.append('audio', id));
      
      if (selectedCover instanceof File) {
         data.append('cover', selectedCover);
      } else if (!selectedCover && (!editAlbum?.cover || editAlbum.cover === 'No Cover')) {
         const lastSong = existingTracks.find(t => t.id === allTrackIds[allTrackIds.length - 1] || t._id === allTrackIds[allTrackIds.length - 1]);
         if (lastSong && lastSong.cover) {
           data.append('coverUrl', lastSong.cover);
         }
      }

      await authApi.put(`/api/albums/${editAlbum._id}`, data);

      showSuccessToast("Album updated successfully!");
      // Dispatch an event to refresh the UI
      window.dispatchEvent(new CustomEvent('songUploaded'));
      onClose();
    } catch (error) {
      console.error(error);
      showErrorToast(error.response?.data?.message || 'Failed to update album');
    } finally {
      setIsSubmitting(false);
      setStatusText('');
    }
  };

  const handleDelete = async () => {
    if (!editAlbum || !editAlbum._id) return;
    setIsDeleting(true);
    try {
      await deleteAlbumAPI(editAlbum._id);
      showSuccessToast('Album deleted successfully');
      window.dispatchEvent(new CustomEvent('songUploaded'));
      onClose();
    } catch (error) {
      console.error('Failed to delete album', error);
      showErrorToast(error.response?.data?.message || 'Failed to delete album');
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <Modal
      title="Edit Album"
      subtitle="Change the details, or take tracks out."
      size="lg"
      onClose={onClose}
      busy={isSubmitting || isDeleting}
      footer={
        <>
          {editAlbum && canDelete && (
            <button type="button" onClick={() => setShowDeleteConfirm(true)} disabled={isSubmitting || isDeleting} className="mr-auto py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:underline disabled:opacity-50">
              Delete<span className="hidden sm:inline"> Album</span>
            </button>
          )}
          <button type="button" onClick={onClose} disabled={isSubmitting || isDeleting} className="btn-secondary">Cancel</button>
          <button type="submit" form="album-form" disabled={!formData.name || selectedExistingTrackIds.length === 0 || isSubmitting || isDeleting} className="btn-primary flex items-center gap-2">
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? statusText || 'Saving...' : 'Save Changes'}
          </button>
        </>
      }
    >
      <AlbumFields
        formData={formData}
        setFormData={setFormData}
        busy={isSubmitting}
        coverPreview={coverPreview}
        onCoverChange={handleCoverChange}
        tracks={existingTracks}
        selectedIds={selectedExistingTrackIds}
        onToggle={toggleExistingTrack}
        tracksHint="Untick a track to take it out of the album."
        onSubmit={handleSubmit}
      />

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Album"
        message={`Are you sure you want to delete the album "${formData.name}"? This action cannot be undone.`}
        confirmText="Delete"
        isDangerous={true}
        isLoading={isDeleting}
      />
    </Modal>
  );
}

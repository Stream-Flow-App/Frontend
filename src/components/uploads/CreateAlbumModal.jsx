import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import Modal from '../common/Modal';
import AlbumFields from './AlbumFields';
import { fetchMyUploads } from '../../utils/apiUtils';
import { authApi } from '../../utils/authUtils';
import { showErrorToast, showSuccessToast } from '../../utils/toastUtils';
import { reasonOf } from '../../utils/libraryUtils';

export default function CreateAlbumModal({ onClose }) {
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [existingTracks, setExistingTracks] = useState([]);
  const [selectedExistingTrackIds, setSelectedExistingTrackIds] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [selectedCover, setSelectedCover] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);

  useEffect(() => {
    // Fetch artist's existing approved and pending tracks
    const fetchMyTracks = async () => {
      try {
        const data = await fetchMyUploads();
        setExistingTracks(data.songs || []);
      } catch (err) {
        console.error('Failed to fetch existing tracks', err);
      }
    };
    fetchMyTracks();
  }, []);

  const toggleExistingTrack = (id) => {
    setSelectedExistingTrackIds(prev => 
      prev.includes(id) ? prev.filter(tid => tid !== id) : [...prev, id]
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
    let allTrackIds = [...selectedExistingTrackIds];

    try {


      setStatusText('Creating album playlist...');
      const data = new FormData();
      data.append('name', formData.name);
      data.append('description', formData.description || 'New Album');
      data.append('isPublic', 'true');
      allTrackIds.forEach(id => data.append('audio', id));
      
      if (selectedCover instanceof File) {
         data.append('cover', selectedCover);
      } else {
         const lastSong = existingTracks.find(t => t.id === allTrackIds[allTrackIds.length - 1] || t._id === allTrackIds[allTrackIds.length - 1]);
         if (lastSong && lastSong.cover) {
           data.append('coverUrl', lastSong.cover);
         }
      }

      // 2. Create the Album
      const response = await authApi.post('/api/albums', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      showSuccessToast("Album submitted for moderation!");
      window.dispatchEvent(new CustomEvent('songUploaded'));
      onClose();
    } catch (err) {
      console.error(err);
      showErrorToast(reasonOf(err, 'Failed to create album.'));
    } finally {
      setIsSubmitting(false);
      setStatusText('');
    }
  };

  return (
    <Modal
      title="Create Album"
      subtitle="Group your uploaded tracks into an album. Our team reviews it first."
      size="lg"
      onClose={onClose}
      busy={isSubmitting}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={isSubmitting} className="btn-secondary">Cancel</button>
          <button type="submit" form="album-form" disabled={isSubmitting || !formData.name.trim() || selectedExistingTrackIds.length === 0} className="btn-primary flex items-center gap-2">
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? statusText || 'Submitting...' : 'Submit Album'}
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
        tracksHint="Choose from the tracks you uploaded."
        onSubmit={handleSubmit}
      />
    </Modal>
  );
}

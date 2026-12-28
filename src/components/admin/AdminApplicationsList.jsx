import { useState, useEffect } from 'react';
import { ExternalLink, Check, X, User } from 'lucide-react';
import { authApi } from '../../utils/authUtils';
import { problemOf } from '../../utils/adminApiUtils';
import { showErrorToast, showSuccessToast } from '../../utils/toastUtils';
import ConfirmModal from '../common/ConfirmModal';
import { Empty, Failed, Loading } from './AdminParts';

export default function AdminApplicationsList() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [reviewing, setReviewing] = useState(null); // { app, status }

  const fetchApplications = async () => {
    try {
      setFailed(false);
      const res = await authApi.get('/api/applications/admin');
      if (res.data) {
        setApplications(res.data.applications);
      }
    } catch (err) {
      console.error('Failed to fetch applications:', err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleReview = async (reviewNotes) => {
    const { app, status } = reviewing;
    setActionLoading(app._id);
    try {
      await authApi.patch(`/api/applications/admin/${app._id}/review`, { status, ...(status === 'rejected' && { reviewNotes }) });
      showSuccessToast(`Application ${status}`);
      setApplications((all) => all.filter((a) => a._id !== app._id));
    } catch (err) {
      showErrorToast(problemOf(err, 'Failed to review application'));
      fetchApplications(); // somebody else may have answered it
    } finally {
      setActionLoading(null);
      setReviewing(null);
    }
  };

  if (loading) return <Loading />;
  if (failed) return <Failed onRetry={fetchApplications}>The applications could not be loaded.</Failed>;
  if (applications.length === 0) return <Empty title="All caught up!">There are no applications to review.</Empty>;

  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-4">Artist Applications ({applications.length})</h2>
      
      <div className="space-y-6">
        {applications.map((app) => (
          <div key={app._id} className="panel p-4 sm:p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-12 h-12 flex-shrink-0 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center overflow-hidden border border-purple-500/30">
                  {app.user.profileImg && app.user.profileImg !== 'No Profile Picture' ? (
                    <img src={app.user.profileImg} alt={app.user.name} className="w-full h-full object-cover" />
                  ) : (
                    <User className="text-purple-600 dark:text-purple-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">{app.user.name}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 break-words">@{app.user.username} • {app.user.email}</p>
                </div>
              </div>
              
              <div className="flex space-x-3 w-full md:w-auto">
                <button
                  onClick={() => setReviewing({ app, status: 'rejected' })}
                  disabled={actionLoading === app._id}
                  className="btn-secondary flex-1 md:flex-none flex items-center justify-center"
                >
                  <X size={16} className="mr-2" /> Reject
                </button>
                <button
                  onClick={() => setReviewing({ app, status: 'approved' })}
                  disabled={actionLoading === app._id}
                  className="btn-primary flex-1 md:flex-none flex items-center justify-center"
                >
                  <Check size={16} className="mr-2" /> Approve
                </button>
              </div>
            </div>

            <div className="mt-6 bg-gray-50 dark:bg-white/5 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Artist Bio</h4>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap text-sm leading-relaxed">{app.bio}</p>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Portfolio Links</h4>
                <div className="space-y-2">
                  {app.portfolioLinks.soundcloud && (
                    <a href={app.portfolioLinks.soundcloud} target="_blank" rel="noreferrer" className="flex items-center text-sm text-blue-700 dark:text-blue-400 hover:underline">
                      <ExternalLink size={14} className="mr-2" /> SoundCloud
                    </a>
                  )}
                  {app.portfolioLinks.spotify && (
                    <a href={app.portfolioLinks.spotify} target="_blank" rel="noreferrer" className="flex items-center text-sm text-green-700 dark:text-green-400 hover:underline">
                      <ExternalLink size={14} className="mr-2" /> Spotify
                    </a>
                  )}
                  {app.portfolioLinks.youtube && (
                    <a href={app.portfolioLinks.youtube} target="_blank" rel="noreferrer" className="flex items-center text-sm text-red-700 dark:text-red-400 hover:underline">
                      <ExternalLink size={14} className="mr-2" /> YouTube
                    </a>
                  )}
                  {!app.portfolioLinks.soundcloud && !app.portfolioLinks.spotify && !app.portfolioLinks.youtube && (
                    <span className="text-gray-600 dark:text-gray-400 text-sm">No portfolio links provided</span>
                  )}
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-white/5 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Social Media</h4>
                <div className="space-y-2">
                  {app.socialLinks.instagram && (
                    <a href={app.socialLinks.instagram} target="_blank" rel="noreferrer" className="flex items-center text-sm text-pink-700 dark:text-pink-400 hover:underline">
                      <ExternalLink size={14} className="mr-2" /> Instagram
                    </a>
                  )}
                  {app.socialLinks.twitter && (
                    <a href={app.socialLinks.twitter} target="_blank" rel="noreferrer" className="flex items-center text-sm text-blue-700 dark:text-blue-400 hover:underline">
                      <ExternalLink size={14} className="mr-2" /> Twitter / X
                    </a>
                  )}
                  {!app.socialLinks.instagram && !app.socialLinks.twitter && (
                    <span className="text-gray-600 dark:text-gray-400 text-sm">No social links provided</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        isOpen={!!reviewing}
        onClose={() => setReviewing(null)}
        onConfirm={handleReview}
        title={reviewing?.status === 'approved' ? 'Approve Application' : 'Reject Application'}
        message={reviewing?.status === 'approved' ? <><b>{reviewing.app.user.name}</b> becomes an artist right away.</> : <>Reject the application of <b>{reviewing?.app.user.name}</b>? They get a message and may apply again.</>}
        confirmText={reviewing?.status === 'approved' ? 'Approve' : 'Reject'}
        isDangerous={reviewing?.status !== 'approved'}
        isLoading={!!actionLoading}
        askReason={reviewing?.status === 'rejected'}
      />
    </div>
  );
}

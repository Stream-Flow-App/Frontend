import { useCallback, useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { fetchAdminUsers, updateAdminUserBan, updateAdminUserRole, problemOf } from '../../utils/adminApiUtils';
import { Shield, ShieldAlert, Search } from 'lucide-react';
import { showErrorToast, showSuccessToast } from '../../utils/toastUtils';
import { useAuth } from '../../context/AuthContext';
import ConfirmModal from '../common/ConfirmModal';
import { Empty, Failed, Loading, Pager } from './AdminParts';

const isBanned = (user) => !!user.bannedUntil && new Date(user.bannedUntil) > new Date();
const isSuspended = (user) => user.isActive === false || isBanned(user);

const GROUPS = [['users', 'Listeners'], ['artists', 'Artists'], ['mods', 'Staff']];
const ROLES = ['user', 'artist', 'moderator', 'admin'];

const pictureOf = ({ profileImg }) => {
  if (!profileImg || profileImg === 'No Profile Picture' || profileImg.includes('default-profile')) return null;
  return profileImg.startsWith('http') ? profileImg : `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}${profileImg.startsWith('/') ? '' : '/'}${profileImg}`;
};

/** The person's picture, or their first letter where there is none or it is gone. */
const Avatar = ({ user }) => {
  const [broken, setBroken] = useState(false);
  const picture = pictureOf(user);
  return picture && !broken
    ? <img src={picture} alt="" onError={() => setBroken(true)} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
    : <span className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center flex-shrink-0 text-white font-medium text-sm">{user.username?.charAt(0).toUpperCase() || '?'}</span>;
};

export default function AdminUsersList() {
  const { user: me } = useAuth();
  const [data, setData] = useState(null); // { users, totalPages, totalUsers }
  const [failed, setFailed] = useState(false);
  const [asked, setAsked] = useState({ group: 'users', search: '', page: 1 });
  const [banningUser, setBanningUser] = useState(null);
  const [banDuration, setBanDuration] = useState('24');
  const [roleChange, setRoleChange] = useState(null); // { user, role }

  const load = useCallback(async (isCurrent = () => true) => {
    try {
      const found = await fetchAdminUsers(asked.search, asked.page, 10, asked.group);
      if (!isCurrent()) return;
      // The last person of the last page may just have moved to another group
      if (asked.page > 1 && asked.page > found.totalPages) return setAsked({ ...asked, page: Math.max(1, found.totalPages) });
      setData(found);
      setFailed(false);
    } catch {
      if (isCurrent()) setFailed(true);
    }
  }, [asked]);

  useEffect(() => {
    let current = true; // a slow answer to an older search is dropped
    const timer = setTimeout(() => load(() => current), asked.search ? 300 : 0);
    return () => { current = false; clearTimeout(timer); };
  }, [load, asked.search]);

  const handleBan = async () => {
    try {
      await updateAdminUserBan(banningUser.username, banDuration);
      showSuccessToast(banDuration === '0' ? 'Ban lifted' : 'User banned');
      load();
    } catch (err) {
      showErrorToast(problemOf(err, 'Failed to update ban status'));
    } finally {
      setBanningUser(null);
    }
  };

  const handleRoleChange = async () => {
    try {
      await updateAdminUserRole(roleChange.user.username, roleChange.role);
      showSuccessToast('User role updated');
      load();
    } catch (err) {
      showErrorToast(problemOf(err, 'Failed to update role'));
    } finally {
      setRoleChange(null);
    }
  };

  // A moderator manages listeners and artists. Nobody bans an admin or themself.
  const mayBan = (user) => user.role !== 'admin' && !(me?.role === 'moderator' && user.role === 'moderator') && user.username !== me?.username;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
          Manage Users {data && <span className="font-normal text-gray-600 dark:text-gray-400">({data.totalUsers})</span>}
        </h2>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" size={16} />
          <input type="text" aria-label="Search users" placeholder="Search users..." value={asked.search} onChange={(e) => setAsked({ ...asked, search: e.target.value, page: 1 })} className="field !pl-10" />
        </div>
      </div>

      <div className="flex w-fit bg-gray-100 dark:bg-white/10 p-1 rounded-full">
        {GROUPS.map(([id, label]) => (
          <button
            key={id}
            onClick={() => { if (id !== asked.group) { setData(null); setAsked({ ...asked, group: id, page: 1 }); } }}
            aria-pressed={asked.group === id}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${asked.group === id ? 'bg-purple-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {failed ? <Failed onRetry={() => load()}>The users could not be loaded.</Failed>
        : !data ? <Loading />
        : data.users.length === 0 ? <Empty title="Nobody here">{asked.search ? 'Nobody matches your search.' : 'There is nobody in this group yet.'}</Empty>
        : (
          <ul className="panel divide-y divide-gray-200 dark:divide-white/10">
            {data.users.map((user) => (
              <li key={user._id} className="flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 p-3 sm:px-4">
                <Avatar user={user} />
                <div className="flex-1 min-w-0">
                  <p className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                    <span className="truncate">{user.name || user.username}</span>
                    {isSuspended(user) && <span className="badge bg-red-500/10 text-red-700 dark:text-red-400">{isBanned(user) ? 'Banned' : 'Deactivated'}</span>}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 truncate">@{user.username} · {user.email}</p>
                </div>
                {/* On a phone these two get a row of their own */}
                <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto pl-[52px] sm:pl-0">
                  {me?.role === 'admin' && user.role !== 'admin' ? (
                    <select
                      aria-label={`Role of ${user.username}`}
                      value={user.role}
                      onChange={(e) => setRoleChange({ user, role: e.target.value })}
                      className="field !w-36 !py-2 capitalize dark:[&>option]:bg-[#1c1c1c]"
                    >
                      {ROLES.map((role) => <option key={role} value={role}>{role[0].toUpperCase() + role.slice(1)}</option>)}
                    </select>
                  ) : (
                    <span className="badge bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 capitalize">{user.role}</span>
                  )}
                  {mayBan(user) ? (
                    <button
                      onClick={() => { setBanningUser(user); setBanDuration(isSuspended(user) ? '0' : '24'); }}
                      title={isSuspended(user) ? 'Manage Ban' : 'Suspend User'}
                      aria-label={`${isSuspended(user) ? 'Manage the ban of' : 'Suspend'} ${user.username}`}
                      className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${isSuspended(user) ? 'text-yellow-800 dark:text-yellow-400 bg-yellow-500/10 hover:bg-yellow-500/20' : 'text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10'}`}
                    >
                      {isSuspended(user) ? <ShieldAlert size={18} /> : <Shield size={18} />}
                    </button>
                  ) : <span className="w-10" />}
                </div>
              </li>
            ))}
          </ul>
        )}

      {data && !failed && <Pager page={asked.page} pages={data.totalPages} onPage={(page) => setAsked({ ...asked, page })} />}

      <ConfirmModal
        isOpen={!!roleChange}
        onClose={() => setRoleChange(null)}
        onConfirm={handleRoleChange}
        title="Change Role"
        message={<>Change <b>{roleChange?.user.username}</b> from {roleChange?.user.role} to <b>{roleChange?.role}</b>?{roleChange?.role === 'admin' && ' Admins can do everything here, also to other admins.'}</>}
        confirmText="Change"
        isDangerous={roleChange?.role === 'admin'}
      />

      {/* Ban Confirmation Modal */}
      {banningUser && (
        <Modal
          title="Manage User Ban"
          onClose={() => setBanningUser(null)}
          icon={
            <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
          }
          footer={
            <>
              <button type="button" onClick={() => setBanningUser(null)} className="btn-secondary">Cancel</button>
              <button type="button" onClick={handleBan} className={banDuration === '0' ? 'btn-primary' : 'btn-danger'}>
                {banDuration === '0' ? 'Lift Ban' : 'Ban User'}
              </button>
            </>
          }
        >
          <div className="mb-5 space-y-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            <p>You are managing the suspension for <b className="text-gray-900 dark:text-white">{banningUser.username}</b>.</p>
            {isSuspended(banningUser) && (
              <p className="text-yellow-800 dark:text-yellow-400">
                {!isBanned(banningUser) ? 'This account is deactivated.' : banningUser.isActive ? `Currently banned until: ${new Date(banningUser.bannedUntil).toLocaleString()}` : 'Currently banned forever.'}
                {banningUser.suspendedByAdmin && ' An admin decided this, so only an admin can change it.'}
              </p>
            )}
            {banDuration === 'forever' && <p>Their songs, albums and playlists are hidden until the ban is lifted.</p>}
          </div>
          <label className="block">
            <span className="field-label">Ban Duration</span>
            <select value={banDuration} onChange={(e) => setBanDuration(e.target.value)} className="field dark:[&>option]:bg-[#1c1c1c]">
              <option value="24">24 Hours</option>
              <option value="168">7 Days</option>
              <option value="720">30 Days</option>
              <option value="forever">Forever</option>
              <option value="0">Unban (Remove Suspension)</option>
            </select>
          </label>
        </Modal>
      )}
    </div>
  );
}

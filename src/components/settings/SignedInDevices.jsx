import { useCallback, useEffect, useState } from 'react';
import { Laptop, Smartphone, Tablet } from 'lucide-react';
import { endSession, fetchSessions } from '../../utils/authUtils';
import { showToast, TOAST_TYPES } from '../../utils/toastUtils';

const ICONS = { Mobile: Smartphone, Tablet };
const when = (date) => new Date(date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
const nameOf = ({ browser, os, device }) => (browser === 'Unknown' && os === 'Unknown' ? device : `${browser} on ${os}`);

export default function SignedInDevices() {
  const [sessions, setSessions] = useState(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => fetchSessions()
    .then((found) => { setSessions(found); setFailed(false); })
    .catch(() => setFailed(true)), []);
  useEffect(() => { load(); }, [load]);

  const signOut = async (id) => {
    setBusy(true);
    try {
      const { data } = await endSession(id);
      showToast(data.message, TOAST_TYPES.SUCCESS);
    } catch (error) {
      // Already gone is what was wanted
      if (error.response?.status !== 404) showToast('The device could not be signed out. Please try again.', TOAST_TYPES.ERROR);
    }
    await load();
    setBusy(false);
  };

  const others = sessions?.filter((s) => !s.isCurrent) || [];
  return (
    <section className="mt-10 pt-8 border-t border-gray-100 dark:border-gray-800 max-w-xl">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Signed-in devices</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Sign out a device you do not recognise, then change your password.</p>

      {failed && (
        <p className="text-sm text-red-600 dark:text-red-400">
          The list could not be loaded. <button type="button" onClick={load} className="underline font-medium">Try again</button>
        </p>
      )}
      {!sessions && !failed && <p className="text-sm text-gray-500 dark:text-gray-400">Loading...</p>}

      <ul className="divide-y divide-gray-100 dark:divide-gray-800">
        {sessions?.map((session) => {
          const Icon = ICONS[session.device] || Laptop;
          return (
            <li key={session.id} className="flex items-center gap-3 py-3">
              <Icon className="w-5 h-5 shrink-0 text-gray-400" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white">{nameOf(session)}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {session.isCurrent ? 'This device' : `Last active ${when(session.usedAt)}`} · {session.ip}
                </p>
              </div>
              {!session.isCurrent && (
                <button type="button" disabled={busy} onClick={() => signOut(session.id)} className="text-sm font-medium text-red-600 dark:text-red-400 hover:underline disabled:opacity-50">
                  Sign out
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {others.length > 1 && (
        <button type="button" disabled={busy} onClick={() => signOut()} className="mt-4 text-sm font-medium text-red-600 dark:text-red-400 hover:underline disabled:opacity-50">
          Sign out all other devices
        </button>
      )}
    </section>
  );
}

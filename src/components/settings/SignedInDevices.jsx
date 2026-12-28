import { useCallback, useEffect, useState } from 'react';
import { Laptop, Smartphone, Tablet } from 'lucide-react';
import { endSession, fetchSessions } from '../../utils/authUtils';
import { showToast, TOAST_TYPES } from '../../utils/toastUtils';
import DataTable, { RowTitle } from '../common/DataTable';

const ICONS = { Mobile: Smartphone, Tablet };
const when = (date) => new Date(date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
const nameOf = ({ browser, os, device }) => (browser === 'Unknown' && os === 'Unknown' ? device : `${browser} on ${os}`);
const activeAt = (session) => (session.isCurrent ? 'This device' : when(session.usedAt));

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
    <section className="mt-10 pt-8 border-t border-gray-200 dark:border-white/10 max-w-3xl">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Signed-in devices</h2>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Sign out a device you do not recognise, then change your password.</p>

      {failed && (
        <p className="text-sm text-red-600 dark:text-red-400">
          The list could not be loaded. <button type="button" onClick={load} className="underline font-medium">Try again</button>
        </p>
      )}
      {!sessions && !failed && <p className="text-sm text-gray-600 dark:text-gray-400">Loading...</p>}

      {sessions?.length > 0 && (
        <DataTable
          label="Signed-in devices"
          rows={sessions}
          keyOf={(session) => session.id}
          columns={[
            {
              head: 'Device', main: true,
              cell: (session) => {
                const Icon = ICONS[session.device] || Laptop;
                return (
                  <RowTitle
                    picture={<span className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-white/10 flex items-center justify-center flex-shrink-0"><Icon className="w-5 h-5 text-gray-600 dark:text-gray-400" /></span>}
                    title={nameOf(session)}
                    note={<>{session.ip}<span className="md:hidden"> · {activeAt(session)}</span></>}
                  />
                );
              },
            },
            { head: 'Last active', phone: 'hide', width: 'w-48', cell: activeAt },
            {
              head: 'Sign out', right: true, width: 'w-28',
              cell: (session) => !session.isCurrent && (
                <button type="button" disabled={busy} onClick={() => signOut(session.id)} className="font-medium text-red-600 dark:text-red-400 hover:underline disabled:opacity-50 py-2">
                  Sign out
                </button>
              ),
            },
          ]}
        />
      )}

      {others.length > 1 && (
        <button type="button" disabled={busy} onClick={() => signOut()} className="mt-4 text-sm font-medium text-red-600 dark:text-red-400 hover:underline disabled:opacity-50">
          Sign out all other devices
        </button>
      )}
    </section>
  );
}

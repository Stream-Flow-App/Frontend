import { useState } from 'react'
import { Laptop, Smartphone, Tablet } from 'lucide-react'
import { endSession, fetchSessions } from '../../api/account'
import { useLoad } from '../../hooks/useLoad'
import { idOf } from '../../utils/idOf'
import { formatDate } from '../../utils/time'
import { showErrorToast, showSuccessToast } from '../../utils/toast'
import { Button } from '../common/Button'
import DataTable, { RowTitle } from '../common/DataTable'
import { PageLoader } from '../common/Loading'
import { RowIcon } from '../common/Picture'
import { ErrorState } from '../common/States'
import { SectionTitle } from '../common/Text'

const ICONS = { Mobile: Smartphone, Tablet }
const nameOf = ({ browser, os, device }) => (browser === 'Unknown' && os === 'Unknown' ? device : `${browser} on ${os}`)
const activeAt = ({ isCurrent, usedAt }) => (isCurrent ? 'This device' : formatDate(usedAt))

export default function SignedInDevices() {
  const { data: sessions, error, reload } = useLoad(fetchSessions, 'The list could not be loaded.')
  const [isBusy, setIsBusy] = useState(false)

  const signOut = async (id) => {
    setIsBusy(true)
    try {
      showSuccessToast(await endSession(id))
    } catch (reason) {
      // Already gone is what was wanted
      if (reason.response?.status !== 404) showErrorToast('The device could not be signed out. Please try again.')
    }
    await reload()
    setIsBusy(false)
  }

  return (
    <section className="mt-10 pt-8 border-t border-gray-200 dark:border-white/10 max-w-3xl">
      <SectionTitle note="Sign out a device you do not recognise, then change your password.">Signed-in devices</SectionTitle>
      {error && <ErrorState onRetry={reload}>{error}</ErrorState>}
      {!sessions && !error && <PageLoader />}
      {sessions?.length > 0 && (
        <DataTable
          label="Signed-in devices"
          rows={sessions}
          keyOf={idOf}
          columns={[
            {
              head: 'Device', main: true,
              cell: (session) => <RowTitle picture={<RowIcon icon={ICONS[session.device] || Laptop} />} title={nameOf(session)} note={<>{session.ip}<span className="md:hidden"> · {activeAt(session)}</span></>} />,
            },
            { head: 'Last active', phone: 'hide', width: 'w-48', cell: activeAt },
            {
              head: 'Sign out', right: true, width: 'w-28',
              cell: (session) => !session.isCurrent && <Button kind="textDanger" size="sm" disabled={isBusy} onClick={() => signOut(session.id)}>Sign out</Button>,
            },
          ]}
        />
      )}
      {sessions?.filter((session) => !session.isCurrent).length > 1 && (
        <Button kind="dangerSoft" disabled={isBusy} onClick={() => signOut()} className="mt-4">Sign out all other devices</Button>
      )}
    </section>
  )
}

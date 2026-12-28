import { useState } from 'react'
import { ShieldAlert } from 'lucide-react'
import { Button } from '../common/Button'
import { Sign } from '../common/Card'
import { SelectField } from '../common/Field'
import Modal from '../common/Modal'
import Notice from '../common/Notice'
import { Note } from '../common/Text'
import { describeSuspension, isSuspended } from './suspension'

const LIFT = '0'
const DURATIONS = [
  { value: '24', label: '24 Hours' },
  { value: '168', label: '7 Days' },
  { value: '720', label: '30 Days' },
  { value: 'forever', label: 'Forever' },
  { value: LIFT, label: 'Unban (Remove Suspension)' },
]

/** onBan gets the length in hours, 'forever', or '0' to lift the ban. */
export default function BanModal({ user, onBan, onClose }) {
  const [duration, setDuration] = useState(isSuspended(user) ? LIFT : '24')
  const [isBusy, setIsBusy] = useState(false)
  const isLift = duration === LIFT
  const confirm = async () => {
    setIsBusy(true)
    await onBan(duration)
    setIsBusy(false)
  }

  return (
    <Modal
      title="Manage User Ban"
      onClose={onClose}
      busy={isBusy}
      icon={<Sign icon={ShieldAlert} tone="red" />}
      footer={(
        <>
          <Button kind="secondary" onClick={onClose} disabled={isBusy}>Cancel</Button>
          <Button kind={isLift ? 'primary' : 'danger'} onClick={confirm} busy={isBusy}>{isLift ? 'Lift Ban' : 'Ban User'}</Button>
        </>
      )}
    >
      <div className="space-y-4">
        <Note>You are managing the suspension for <b className="text-gray-900 dark:text-white">{user.username}</b>.</Note>
        {isSuspended(user) && <Notice>{describeSuspension(user)}{user.suspendedByAdmin && ' An admin decided this, so only an admin can change it.'}</Notice>}
        <SelectField label="Ban Duration" options={DURATIONS} value={duration} onChange={(e) => setDuration(e.target.value)} hint={duration === 'forever' ? 'Their songs, albums and playlists are hidden until the ban is lifted.' : undefined} />
      </div>
    </Modal>
  )
}

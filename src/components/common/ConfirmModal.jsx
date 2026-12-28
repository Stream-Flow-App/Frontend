import { useState } from 'react'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Button } from './Button'
import { Sign } from './Card'
import { TextArea } from './Field'
import Modal from './Modal'

/**
 * Asks before something is done. Put it on the page only while it asks.
 * onConfirm gets the reason (only asked for with askReason). A failure is for onConfirm to show.
 */
export default function ConfirmModal({ title, confirmText, isDangerous = true, askReason = false, onConfirm, onClose, children }) {
  const [reason, setReason] = useState('')
  const [isBusy, setIsBusy] = useState(false)

  const confirm = async () => {
    setIsBusy(true)
    await onConfirm(reason.trim())
    setIsBusy(false)
  }

  return (
    <Modal
      title={title}
      size="sm"
      onClose={onClose}
      busy={isBusy}
      closeOnBackdrop
      icon={<Sign icon={isDangerous ? AlertTriangle : CheckCircle2} tone={isDangerous ? 'red' : 'purple'} />}
      footer={(
        <>
          <Button kind="secondary" onClick={onClose} disabled={isBusy}>Cancel</Button>
          <Button kind={isDangerous ? 'danger' : 'primary'} onClick={confirm} busy={isBusy}>{confirmText}</Button>
        </>
      )}
    >
      <div className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 [&_b]:text-gray-900 dark:[&_b]:text-white">{children}</div>
      {askReason && (
        <TextArea label="Reason (optional, sent to the person)" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} className="mt-4" />
      )}
    </Modal>
  )
}

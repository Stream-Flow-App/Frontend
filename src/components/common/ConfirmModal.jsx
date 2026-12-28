import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import Modal from './Modal';
import { Button } from './Button';

export default function ConfirmModal({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', isDangerous = true, isLoading = false, askReason = false }) {
  const [reason, setReason] = useState('');
  useEffect(() => { if (isOpen) setReason(''); }, [isOpen]);

  if (!isOpen) return null;

  return (
    <Modal
      title={title}
      size="sm"
      onClose={onClose}
      busy={isLoading}
      closeOnBackdrop
      icon={
        <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${isDangerous ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'}`}>
          {isDangerous ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
        </div>
      }
      footer={
        <>
          <Button kind="secondary" onClick={onClose} disabled={isLoading}>{cancelText}</Button>
          <Button kind={isDangerous ? 'danger' : 'primary'} onClick={askReason ? () => onConfirm(reason.trim()) : onConfirm} busy={isLoading}>
            {isLoading ? 'Processing...' : confirmText}
          </Button>
        </>
      }
    >
      <div className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">{message}</div>
      {askReason && (
        <label className="block mt-4">
          <span className="field-label">Reason (optional, sent to the person)</span>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={3} className="field" />
        </label>
      )}
    </Modal>
  );
}

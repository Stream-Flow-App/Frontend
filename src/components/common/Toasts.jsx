import { useEffect, useSyncExternalStore } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { getToasts, hideToast, subscribe } from '../../utils/toast'
import { IconButton } from './Button'

const LOOKS = {
  success: [CheckCircle2, 'text-green-700 dark:text-green-400'],
  error: [AlertCircle, 'text-red-600 dark:text-red-400'],
  info: [Info, 'text-blue-700 dark:text-blue-400'],
}

function Toast({ id, type, message, duration }) {
  const [Icon, colour] = LOOKS[type]
  useEffect(() => {
    const timer = setTimeout(() => hideToast(id), duration)
    return () => clearTimeout(timer)
  }, [id, duration])
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className="glass-panel flex items-center gap-3 w-full max-w-sm rounded-2xl pl-4 pr-1.5 py-1.5 animate-slide-in">
      <Icon className={`w-5 h-5 flex-shrink-0 ${colour}`} />
      <p className="flex-1 min-w-0 text-sm font-medium break-words text-gray-900 dark:text-white">{message}</p>
      <IconButton label="Close message" icon={X} onClick={() => hideToast(id)} />
    </div>
  )
}

/** Shows the messages of utils/toast. The page has it once, in Layout. */
export default function Toasts() {
  const toasts = useSyncExternalStore(subscribe, getToasts)
  return (
    <div className="fixed right-2 sm:right-4 left-2 sm:left-auto top-16 sm:top-20 z-[70] flex flex-col items-end gap-2 pointer-events-none [&>*]:pointer-events-auto">
      {toasts.map((toast) => <Toast key={toast.id} {...toast} />)}
    </div>
  )
}

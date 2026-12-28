import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { TONES } from './tones'

const LOOKS = { success: ['green', CheckCircle2], error: ['red', AlertCircle], info: ['purple', Info] }

/** What happened, or what to know, in the page itself. */
export default function Notice({ kind = 'info', className = '', children }) {
  const [tone, Icon] = LOOKS[kind]
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2.5 px-4 py-3 rounded-xl text-sm ${TONES[tone]} ${className}`}>
      <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}

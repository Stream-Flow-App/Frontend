import { AlertCircle } from 'lucide-react'
import { Button } from './Button'
import { Sign } from './Card'
import { CardTitle, Note } from './Text'

/** Nothing here yet. `action` is a button that helps. */
export const EmptyState = ({ icon, tone, title, action, children }) => (
  <div className="panel flex flex-col items-center px-4 py-14 text-center">
    {icon && <Sign icon={icon} tone={tone} size="lg" className="mb-4" />}
    <CardTitle>{title}</CardTitle>
    {children && <Note className="mt-1 max-w-sm">{children}</Note>}
    {action && <div className="mt-5">{action}</div>}
  </div>
)

/** Something could not be loaded. That is never shown as an empty list. */
export const ErrorState = ({ title = 'Something went wrong', onRetry, action, children }) => (
  <div role="alert">
    <EmptyState icon={AlertCircle} tone="red" title={title} action={onRetry ? <Button onClick={onRetry}>Try Again</Button> : action}>{children}</EmptyState>
  </div>
)

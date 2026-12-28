/*
 * Every heading and small text of the site comes from this file.
 *   PageTitle     the name of the page (h1); `big` on a banner
 *   SectionTitle  a part of the page (h2), with an optional button at its end
 *   CardTitle     inside a card (h3)
 *   GroupLabel    above a short list of links or results (h3; `as="h2"` right under the page name)
 *   Note          a sentence that explains
 * className is for the place on the page, not for the look.
 */

export const PageTitle = ({ big = false, className = '', children }) => (
  <h1 className={`${big ? 'text-3xl sm:text-4xl lg:text-5xl tracking-tight' : 'text-2xl sm:text-3xl'} font-bold break-words ${className}`}>{children}</h1>
)

export const SectionTitle = ({ action, note, className = 'mb-4', children }) => (
  <div className={`flex items-center justify-between gap-3 ${className}`}>
    <div className="min-w-0">
      <h2 className="text-xl sm:text-2xl font-bold">{children}</h2>
      {note && <Note className="mt-1">{note}</Note>}
    </div>
    {action}
  </div>
)

export const CardTitle = ({ className = '', children }) => <h3 className={`text-lg font-bold ${className}`}>{children}</h3>

export const GroupLabel = ({ as = 'h3', className = '', children }) => {
  const Tag = as
  return <Tag className={`font-sans text-xs font-semibold tracking-normal text-gray-600 dark:text-gray-400 ${className}`}>{children}</Tag>
}

export const Note = ({ className = '', children }) => <p className={`text-sm text-gray-600 dark:text-gray-400 ${className}`}>{children}</p>

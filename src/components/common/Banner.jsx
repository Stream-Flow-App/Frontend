import { Sign } from './Card'
import { Note, PageTitle } from './Text'

/** The dark, coloured top of a page. Without a title it is only the picture. */
export const Banner = ({ title, big, note, className = 'p-6 sm:p-10', children }) => (
  <header className={`relative overflow-hidden rounded-2xl bg-[#0f0c29] text-white ${className}`}>
    <div aria-hidden="true" className="absolute inset-0 opacity-60 pointer-events-none">
      <div className="absolute -top-1/4 -left-[10%] w-1/2 h-[150%] rounded-full bg-purple-600 mix-blend-screen blur-[100px] animate-blob" />
      <div className="absolute -top-[10%] -right-[10%] w-2/5 h-[120%] rounded-full bg-cyan-500 mix-blend-screen blur-[100px] animate-blob" />
      <div className="absolute -bottom-1/2 left-1/4 w-1/2 h-full rounded-full bg-pink-600 mix-blend-screen blur-[100px] animate-blob" />
    </div>
    <div className="relative">
      {title && <PageTitle big={big}>{title}</PageTitle>}
      {note && <p className="mt-2 text-sm sm:text-base text-gray-300">{note}</p>}
      {children}
    </div>
  </header>
)

/** The top of an album or artist page: a big picture beside the name. */
export const PictureHeader = ({ picture, kind, title, children }) => (
  <header className="flex flex-col sm:flex-row items-center sm:items-end gap-6 sm:gap-8 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-purple-100 to-purple-50 dark:from-purple-900/40 dark:to-purple-900/10">
    {picture}
    <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
      <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">{kind}</p>
      <PageTitle big>{title}</PageTitle>
      {children}
    </div>
  </header>
)

/** The top of a page that is mostly text or a form. */
export const PageIntro = ({ icon, title, children }) => (
  <header className="flex flex-col items-center text-center mb-8 sm:mb-10">
    <Sign icon={icon} size="lg" className="mb-4" />
    <PageTitle>{title}</PageTitle>
    <Note className="mt-3 max-w-2xl sm:text-base">{children}</Note>
  </header>
)

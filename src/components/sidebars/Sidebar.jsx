import { Compass, Heart, HelpCircle, Info, LayoutDashboard, Library, Shield, ShieldAlert, Upload, X } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { useMusic } from '../../context/useMusic'
import { useResizableWidth } from '../../hooks/useResizableWidth'
import { askToSignIn } from '../../utils/events'
import { STAFF } from '../../utils/roles'
import { Button, IconButton } from '../common/Button'
import { CardTitle, Note } from '../common/Text'
import ArtistActions from './ArtistActions'
import NavItem from './NavItem'
import PlaylistNav from './PlaylistNav'

const ARTIST_LINKS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/browse', icon: Compass, label: 'Browse' },
  { to: '/uploads', icon: Upload, label: 'Your Uploads' },
]
const LIBRARY_LINKS = [{ to: '/favorites', icon: Heart, label: 'Liked Songs' }]
const STAFF_LINKS = [{ to: '/admin', icon: ShieldAlert, label: 'Admin Dashboard' }]
const SITE_LINKS = [
  { to: '/about', icon: Info, label: 'About Us' },
  { to: '/privacy', icon: Shield, label: 'Privacy Policy' },
  { to: '/support', icon: HelpCircle, label: 'Support' },
]

const Links = ({ label, items, onNavigate }) => (
  <nav aria-label={label} className="space-y-1 flex-shrink-0">
    {items.map(({ label: name, ...item }) => <NavItem key={item.to} {...item} onClick={onNavigate}>{name}</NavItem>)}
  </nav>
)

const SignInPrompt = () => (
  <div className="flex-1 flex flex-col items-center justify-center px-4 text-center">
    <Library className="w-12 h-12 mb-4 text-gray-400 dark:text-gray-500" />
    <CardTitle>Sign in to view your library</CardTitle>
    <Note className="mt-1 mb-5">Save your favorite songs and create playlists.</Note>
    <Button onClick={() => askToSignIn()}>Sign In</Button>
  </div>
)

export default function Sidebar({ isOpen, onClose }) {
  const { isAuthenticated, user } = useAuth()
  const { state } = useMusic()
  const { width, isResizing, startResizing } = useResizableWidth({ start: 280, min: 240, max: 400 })
  const isArtist = user?.role === 'artist'
  const links = [...(isArtist ? ARTIST_LINKS : []), ...LIBRARY_LINKS, ...(STAFF.includes(user?.role) ? STAFF_LINKS : [])]

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 z-50 lg:hidden" onClick={onClose} />}

      <aside
        aria-label="Your library"
        style={{ '--width': `${width}px` }}
        className={`fixed lg:relative inset-y-0 left-0 z-[60] lg:z-0 w-80 sm:w-72 lg:w-[var(--width)] flex-shrink-0 flex flex-col px-3 py-3 sm:py-4 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-white/10 shadow-2xl lg:shadow-none ${
          isResizing ? '' : 'transition-all duration-200'
        } ${isOpen ? '' : '-translate-x-full invisible lg:translate-x-0 lg:visible'} ${state.currentSong ? 'pb-36 sm:pb-28 lg:pb-28' : ''}`}
      >
        <div onMouseDown={startResizing} className="group hidden lg:flex absolute inset-y-0 right-0 w-2 cursor-col-resize z-10 justify-center">
          <span className={`w-px h-full bg-black/30 dark:bg-white/40 transition-opacity ${isResizing ? '' : 'opacity-0 group-hover:opacity-100'}`} />
        </div>

        <div className="flex items-center justify-between flex-shrink-0 px-3 sm:px-4 min-h-[44px]">
          <h2 className="flex items-center gap-3 text-base sm:text-lg font-semibold"><Library className="w-5 h-5 text-gray-600 dark:text-gray-400" /> Your Library</h2>
          <IconButton size="lg" label="Close sidebar" icon={X} onClick={onClose} className="inline-flex lg:hidden" />
        </div>

        {isAuthenticated ? (
          <>
            <Links label="Library" items={links} onNavigate={onClose} />
            <PlaylistNav onNavigate={onClose} />
          </>
        ) : <SignInPrompt />}

        {isArtist ? <ArtistActions /> : (
          <div className="flex-shrink-0 pt-3 border-t border-gray-200 dark:border-white/10"><Links label="About StreamFlow" items={SITE_LINKS} onNavigate={onClose} /></div>
        )}
      </aside>
    </>
  )
}

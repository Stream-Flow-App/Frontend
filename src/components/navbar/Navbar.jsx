import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, Menu, Moon, Search, Sun } from 'lucide-react'
import logo from '../../assets/logo_transparent.webp'
import { useAuth } from '../../context/useAuth'
import { useTheme } from '../../context/useTheme'
import { askToSignIn } from '../../utils/events'
import { Button, IconButton } from '../common/Button'
import { Spinner } from '../common/Loading'
import AccountMenu from './AccountMenu'
import SearchBox from './SearchBox'

const Account = () => {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return <Spinner className="m-2" />
  if (isAuthenticated) return <AccountMenu />
  return (
    <>
      <Button kind="ghost" onClick={() => askToSignIn('signup')} className="hidden lg:inline-flex">Sign Up</Button>
      <Button size="sm" onClick={() => askToSignIn()}>Sign In</Button>
    </>
  )
}

export default function Navbar({ onMenuClick }) {
  const { isDark, toggleTheme } = useTheme()
  const { pathname } = useLocation()
  const [isSearchOpen, setIsSearchOpen] = useState(false) // on phones and tablets
  const side = 'flex items-center sm:gap-2 [@media(min-width:400px)]:flex-1'

  return (
    <nav aria-label="Main" className="sticky top-0 z-30 px-2 sm:px-4 lg:px-6 py-2.5 sm:py-3 short:py-1 flex items-center justify-between gap-1 lg:gap-5 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-white/10 shadow-md">
      <div className={`${side} lg:hidden`}>
        <IconButton label="Open menu" icon={Menu} onClick={onMenuClick} />
        <IconButton label="Search" icon={Search} onClick={() => setIsSearchOpen(true)} />
      </div>

      <Link to="/" className="flex items-center gap-3 min-h-[40px]">
        <img src={logo} alt="" className="hidden lg:block w-12 h-12 object-contain" />
        <span className="font-bold text-base [@media(min-width:400px)]:text-lg lg:text-2xl bg-gradient-to-bl from-purple-600 via-purple-500 to-blue-600 bg-clip-text text-transparent">StreamFlow</span>
      </Link>

      <div className="hidden lg:flex items-center gap-4 flex-1 max-w-xl">
        <IconButton to="/" size="lg" label="Home" icon={Home} active={pathname === '/' || pathname === '/browse'} />
        <SearchBox className="flex-1" />
      </div>

      <div className={`${side} justify-end lg:!flex-none`}>
        <IconButton label="Switch theme" icon={isDark ? Sun : Moon} onClick={toggleTheme} />
        <Account />
      </div>

      {isSearchOpen && (
        <div className="lg:hidden absolute inset-0 z-40 flex items-center px-4 bg-white dark:bg-gray-800">
          <SearchBox autoFocus onClose={() => setIsSearchOpen(false)} className="flex-1" />
        </div>
      )}
    </nav>
  )
}

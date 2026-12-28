import { LogOut, Settings, User } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import { showInfoToast } from '../../utils/toast'
import { MenuItem } from '../common/Button'
import Dropdown, { MenuLine } from '../common/Dropdown'
import { Avatar } from '../common/Picture'

export default function AccountMenu() {
  const { user, logout } = useAuth()

  const leave = async () => {
    await logout()
    showInfoToast('You have been logged out. See you next time!')
  }

  return (
    <Dropdown
      button={(button) => (
        <button type="button" aria-label="Account menu" {...button} className="flex items-center gap-2 min-w-0 p-1 lg:pr-3 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500">
          <Avatar of={user} size="sm" />
          <span className="hidden lg:block max-w-[10rem] truncate text-sm font-medium">{user.username}</span>
        </button>
      )}
    >
      <div className="px-3 py-2 mb-1 border-b border-gray-200 dark:border-white/10">
        <p className="text-sm font-semibold truncate">{user.username}</p>
        <p className="text-xs truncate text-gray-600 dark:text-gray-400">{user.email}</p>
      </div>
      <MenuItem to="/profile" icon={User}>Profile</MenuItem>
      <MenuItem to="/settings" icon={Settings}>Settings</MenuItem>
      <MenuLine />
      <MenuItem danger icon={LogOut} onClick={leave}>Logout</MenuItem>
    </Dropdown>
  )
}

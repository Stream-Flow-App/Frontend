import { NavLink } from 'react-router-dom'

/** A line of the side menu that leads to a page. */
export default function NavItem({ to, icon, note, onClick, children }) {
  const Icon = icon
  return (
    <NavLink
      to={to}
      end
      onClick={onClick}
      className={({ isActive }) => `flex items-center gap-3 px-3 sm:px-4 py-2 min-h-[48px] rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-purple-500 ${
        isActive ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10'
      }`}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      <span className="min-w-0">
        <span className="block truncate font-medium text-sm sm:text-base">{children}</span>
        {note && <span className="block text-xs text-gray-600 dark:text-gray-400">{note}</span>}
      </span>
    </NavLink>
  )
}

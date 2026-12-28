import { Link } from 'react-router-dom'
import { Button } from '../common/Button'

const PAGES = [['/about', 'About'], ['/privacy', 'Privacy'], ['/support', 'Support']]
const OutLink = ({ to, children }) => <Button kind="text" size="inline" href={to} target="_blank" rel="noreferrer">{children}</Button>

export default function Footer() {
  return (
    <footer className="mt-auto py-4 px-6 space-y-1 text-center text-xs text-gray-600 dark:text-gray-400 border-t border-gray-200 dark:border-white/10">
      <nav aria-label="Footer" className="flex justify-center gap-5 font-medium">
        {PAGES.map(([to, name]) => <Link key={to} to={to} className="inline-flex items-center min-h-[40px] hover:underline">{name}</Link>)}
      </nav>
      <p>
        &copy; {new Date().getFullYear()} StreamFlow. Built by <OutLink to="https://github.com/Zack-River">Zack River</OutLink> &amp; <OutLink to="https://github.com/ziad328">Ziad Seleem</OutLink>
      </p>
      <p>Ideas or bugs? <OutLink to="https://github.com/Stream-Flow-App">Visit the StreamFlow Org</OutLink>.</p>
    </footer>
  )
}

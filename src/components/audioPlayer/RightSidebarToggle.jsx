import { ListMusic } from 'lucide-react'

export default function RightSidebarToggle({ isOpen, onToggle }) {
    return (
        <button
            onClick={onToggle}
            aria-label="Queue"
            aria-expanded={isOpen}
            title="Queue"
            className={`p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 ${isOpen ? "text-purple-500" : ""}`}
        >
            <ListMusic className="w-4 h-4" />
        </button>
    )
}

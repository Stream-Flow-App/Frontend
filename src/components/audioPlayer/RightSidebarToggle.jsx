import { ListMusic } from 'lucide-react'
import { IconButton } from '../common/Button'

export default function RightSidebarToggle({ isOpen, onToggle }) {
    return <IconButton size="lg" label="Queue" icon={ListMusic} active={isOpen} aria-expanded={isOpen} onClick={onToggle} />
}

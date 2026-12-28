import { useState } from 'react'
import { Database, Moon, Sun, Volume2 } from 'lucide-react'
import { useTheme } from '../../context/useTheme'
import { Switch } from '../common/Button'
import { Card } from '../common/Card'
import { SelectField } from '../common/Field'
import { CardTitle, Note, SectionTitle } from '../common/Text'

const QUALITIES = [
  { value: 'standard', label: 'Standard (96 kbps)' },
  { value: 'high', label: 'High (160 kbps)' },
  { value: 'ultra', label: 'Ultra (320 kbps)' },
]

const Row = ({ icon, title, note, children }) => {
  const Icon = icon
  return (
    <div className="flex items-center justify-between gap-4 py-5 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <CardTitle className="flex items-center gap-2 !text-base"><Icon className="w-4 h-4 flex-shrink-0" /> {title}</CardTitle>
        <Note className="mt-1">{note}</Note>
      </div>
      {children}
    </div>
  )
}

export default function PreferenceSettings() {
  const { isDark, toggleTheme } = useTheme()
  const [quality, setQuality] = useState('high')
  const [dataSaver, setDataSaver] = useState(false)
  return (
    <Card>
      <SectionTitle>App Preferences</SectionTitle>
      <div className="max-w-2xl divide-y divide-gray-200 dark:divide-white/10">
        <Row icon={isDark ? Moon : Sun} title="Appearance" note="Toggle between Light and Dark mode."><Switch label="Dark mode" checked={isDark} onChange={toggleTheme} /></Row>
        <Row icon={Volume2} title="Audio Quality" note="Choose your preferred streaming quality.">
          <SelectField hiddenLabel label="Audio quality" options={QUALITIES} value={quality} onChange={(e) => setQuality(e.target.value)} className="w-40 sm:w-52 flex-shrink-0" />
        </Row>
        <Row icon={Database} title="Data Saver" note="Sets audio quality to standard when on mobile data."><Switch label="Data saver" checked={dataSaver} onChange={setDataSaver} /></Row>
      </div>
    </Card>
  )
}

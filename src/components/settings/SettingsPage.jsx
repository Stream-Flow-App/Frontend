import { useState } from 'react'
import { Lock, MonitorSmartphone, UserCog } from 'lucide-react'
import { Banner } from '../common/Banner'
import { Tabs } from '../common/Button'
import AccountSettings from './AccountSettings'
import PreferenceSettings from './PreferenceSettings'
import SecuritySettings from './SecuritySettings'

const SECTIONS = [
  { id: 'account', label: 'Account', icon: UserCog, Section: AccountSettings },
  { id: 'security', label: 'Security', icon: Lock, Section: SecuritySettings },
  { id: 'preferences', label: 'Preferences', icon: MonitorSmartphone, Section: PreferenceSettings },
]

export default function SettingsPage() {
  const [openId, setOpenId] = useState('account')
  const { Section } = SECTIONS.find(({ id }) => id === openId)
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Banner title="Settings" note="Manage your private account details and app preferences." />
      <Tabs full label="Settings sections" items={SECTIONS} value={openId} onChange={setOpenId} />
      <Section />
    </div>
  )
}

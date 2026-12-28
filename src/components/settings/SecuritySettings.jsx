import { useState } from 'react'
import { Lock } from 'lucide-react'
import { changePassword } from '../../api/account'
import { newPassword, PASSWORD_HINT } from '../../utils/passwordRule'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { PasswordField } from '../common/Field'
import Notice from '../common/Notice'
import { SectionTitle } from '../common/Text'
import SignedInDevices from './SignedInDevices'
import { useSettingsForm } from './useSettingsForm'

const EMPTY = { current: '', next: '' }

export default function SecuritySettings() {
  const [passwords, setPasswords] = useState(EMPTY)
  const [changes, setChanges] = useState(0) // each one signs out the other devices, so the list loads again
  const { isSaving, result, onSubmit } = useSettingsForm(async () => {
    await newPassword.validate(passwords.next)
    const answer = await changePassword(passwords.current, passwords.next)
    setPasswords(EMPTY)
    setChanges(changes + 1)
    return answer
  })

  return (
    <Card>
      <SectionTitle>Security & Password</SectionTitle>
      <form onSubmit={onSubmit} className="space-y-5 max-w-xl">
        <PasswordField label="Current Password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} required autoComplete="current-password" />
        <PasswordField label="New Password" hint={PASSWORD_HINT} value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} required autoComplete="new-password" />
        {result && <Notice kind={result.kind}>{result.text}</Notice>}
        <Button type="submit" icon={Lock} busy={isSaving}>{isSaving ? 'Updating...' : 'Update Password'}</Button>
      </form>
      <SignedInDevices key={changes} />
    </Card>
  )
}

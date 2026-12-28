import { useState } from 'react'
import { Save } from 'lucide-react'
import { updateProfile } from '../../api/account'
import { useAuth } from '../../context/useAuth'
import { Button } from '../common/Button'
import { Card } from '../common/Card'
import { SelectField, TextField } from '../common/Field'
import Notice from '../common/Notice'
import { Note, SectionTitle } from '../common/Text'
import { useSettingsForm } from './useSettingsForm'

const COUNTRIES = [
  ['+1', '🇺🇸'], ['+44', '🇬🇧'], ['+91', '🇮🇳'], ['+61', '🇦🇺'], ['+81', '🇯🇵'], ['+49', '🇩🇪'], ['+33', '🇫🇷'],
  ['+971', '🇦🇪'], ['+966', '🇸🇦'], ['+20', '🇪🇬'], ['+212', '🇲🇦'], ['+213', '🇩🇿'], ['+216', '🇹🇳'],
].map(([code, flag]) => ({ value: code, label: `${flag} ${code}` }))

const splitPhone = (phone = '') => {
  const code = COUNTRIES.find(({ value }) => phone?.startsWith(value))?.value
  return code ? { code, number: phone.slice(code.length).trim() } : { code: '+1', number: phone || '' }
}

export default function AccountSettings() {
  const { user, updateUser } = useAuth()
  const [phone, setPhone] = useState(() => splitPhone(user.phone))
  const { isSaving, result, onSubmit } = useSettingsForm(async () => {
    const number = phone.number.trim()
    updateUser(await updateProfile({ phone: number && `${phone.code} ${number}` }))
    return 'Account updated successfully!'
  })

  return (
    <Card>
      <SectionTitle>Private Details</SectionTitle>
      <form onSubmit={onSubmit} className="space-y-5 max-w-xl">
        <div>
          <div className="flex gap-2 items-end">
            <SelectField label="Country code" options={COUNTRIES} value={phone.code} onChange={(e) => setPhone({ ...phone, code: e.target.value })} className="w-32 flex-shrink-0" />
            <TextField label="Phone number" type="tel" value={phone.number} onChange={(e) => setPhone({ ...phone, number: e.target.value })} autoComplete="tel-national" className="flex-1 min-w-0" />
          </div>
          <Note className="mt-2">This number is kept private and used for account recovery.</Note>
        </div>
        {result && <Notice kind={result.kind}>{result.text}</Notice>}
        <Button type="submit" icon={Save} busy={isSaving}>{isSaving ? 'Saving...' : 'Save Private Details'}</Button>
      </form>
    </Card>
  )
}

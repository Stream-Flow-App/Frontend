import { useState } from 'react'

/** Sends a small form. `send` answers the words for success, or throws. `result` goes into a Notice. */
export const useSettingsForm = (send) => {
  const [isSaving, setIsSaving] = useState(false)
  const [result, setResult] = useState(null) // { kind, text }

  const onSubmit = async (event) => {
    event.preventDefault()
    setIsSaving(true)
    setResult(null)
    try {
      setResult({ kind: 'success', text: await send() })
    } catch (error) {
      setResult({ kind: 'error', text: error.message })
    }
    setIsSaving(false)
  }
  return { isSaving, result, onSubmit }
}

import { useEffect, useState } from 'react'

/** An address to show a picture that was chosen but not sent yet, or null. */
export const usePreview = (file) => {
  const [address, setAddress] = useState(null)
  useEffect(() => {
    if (!file) return setAddress(null)
    const made = URL.createObjectURL(file)
    setAddress(made)
    return () => URL.revokeObjectURL(made)
  }, [file])
  return address
}

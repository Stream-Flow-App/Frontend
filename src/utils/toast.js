// The short messages in the corner. components/common/Toasts shows them.
let toasts = []
let nextId = 1
const listeners = new Set()

const change = (next) => {
  toasts = next
  listeners.forEach((listener) => listener())
}

export const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const getToasts = () => toasts
export const hideToast = (id) => change(toasts.filter((toast) => toast.id !== id))

/** A new message takes the place of the last one of its kind, so they never pile up. */
const show = (type) => (message, duration = 5000) => {
  change([...toasts.filter((toast) => toast.type !== type), { id: nextId++, type, message, duration }])
}

export const showSuccessToast = show('success')
export const showErrorToast = show('error')
export const showInfoToast = show('info')

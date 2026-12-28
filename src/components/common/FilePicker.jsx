import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { showErrorToast } from '../../utils/toast'
import { Button } from './Button'

/** One file to choose, by button or by dropping it on the box. `kind` is 'image' or 'audio'. */
export default function FilePicker({ kind, label, picture, title, hint, button, disabled, onFile, children }) {
  const input = useRef(null)
  const [isOver, setIsOver] = useState(false)

  const take = (file) => {
    if (!file) return
    if (file.type.startsWith(`${kind}/`)) onFile(file)
    else showErrorToast(`Please choose an ${kind} file`)
  }
  const onDrop = (event) => {
    event.preventDefault()
    setIsOver(false)
    if (!disabled) take(event.dataTransfer.files[0])
  }
  const onDragOver = (event) => {
    event.preventDefault()
    setIsOver(true)
  }
  const onChange = ({ target }) => {
    take(target.files[0])
    target.value = '' // so the same file can be chosen again
  }

  return (
    <div>
      <p className="field-label">{label}</p>
      <div
        onDragOver={onDragOver}
        onDragLeave={() => setIsOver(false)}
        onDrop={onDrop}
        className={`flex items-center gap-4 p-3 rounded-xl border border-dashed transition-colors ${isOver ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 'border-gray-300 dark:border-white/20'}`}
      >
        {picture}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate" title={title}>{title}</p>
          <p className="mt-0.5 mb-2 text-xs text-gray-600 dark:text-gray-400">{hint}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button kind="secondary" size="sm" icon={Upload} onClick={() => input.current.click()} disabled={disabled}>{button}</Button>
            {children}
          </div>
        </div>
        <input ref={input} type="file" accept={`${kind}/*`} aria-label={label} className="hidden" disabled={disabled} onChange={onChange} />
      </div>
    </div>
  )
}

/** The square in front of a picker: the cover that was chosen, or a sign. */
export function PickerSign({ icon }) {
  const Icon = icon
  return <span className="w-20 h-20 rounded-lg flex-shrink-0 flex items-center justify-center bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"><Icon className="w-7 h-7" /></span>
}

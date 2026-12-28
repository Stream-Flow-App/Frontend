import { useId, useState } from 'react'
import { Eye, EyeOff, Search, X } from 'lucide-react'
import { IconButton } from './Button'
import { Spinner } from './Loading'

/*
 * Every place to type or choose something comes from this file.
 *   TextField, PasswordField, TextArea, SelectField, SearchField, Checkbox
 * `label` is always read aloud; `hiddenLabel` only keeps it off the screen.
 * In a Formik form, use FormField (FormField.jsx) around them.
 */

const Frame = ({ id, label, hiddenLabel, hint, error, className = '', children }) => (
  <div className={className}>
    <label htmlFor={id} className={hiddenLabel ? 'sr-only' : 'field-label'}>{label}</label>
    {children}
    {(error || hint) && (
      <p id={`${id}-note`} className={`mt-1.5 text-xs ${error ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400'}`}>{error || hint}</p>
    )}
  </div>
)

/** Splits what the frame needs from what the input itself gets. */
const useField = ({ label, hiddenLabel, hint, error, className, ...input }) => {
  const id = useId()
  return {
    frame: { id, label, hiddenLabel, hint, error, className },
    input: { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? `${id}-note` : undefined, ...input },
    border: error ? '!border-red-500' : '',
  }
}

/** `start` is an icon in front, `end` a button behind the text. */
export function TextField({ start, end, ...props }) {
  const { frame, input, border } = useField(props)
  const Start = start
  return (
    <Frame {...frame}>
      <div className="relative">
        {Start && <Start className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-gray-400 pointer-events-none" />}
        <input type="text" {...input} className={`field ${border} ${Start ? '!pl-10' : ''} ${end ? '!pr-12' : ''}`} />
        {end && <div className="absolute right-1 top-1/2 -translate-y-1/2 flex">{end}</div>}
      </div>
    </Frame>
  )
}

export function PasswordField(props) {
  const [isVisible, setIsVisible] = useState(false)
  return (
    <TextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      end={<IconButton label={isVisible ? 'Hide password' : 'Show password'} icon={isVisible ? EyeOff : Eye} onClick={() => setIsVisible(!isVisible)} />}
    />
  )
}

export function TextArea({ rows = 3, ...props }) {
  const { frame, input, border } = useField(props)
  return <Frame {...frame}><textarea rows={rows} {...input} className={`field ${border}`} /></Frame>
}

/** options: [{ value, label }] or plain words */
export function SelectField({ options, ...props }) {
  const { frame, input, border } = useField(props)
  return (
    <Frame {...frame}>
      <select {...input} className={`field ${border}`}>
        {options.map((option) => <option key={option.value ?? option} value={option.value ?? option} className="text-gray-900">{option.label ?? option}</option>)}
      </select>
    </Frame>
  )
}

/** onChange gets the text. The cross empties it, or calls onClose when there is one. */
export function SearchField({ label = 'Search', value, onChange, onClose, isBusy = false, ...props }) {
  const clear = onClose || (() => onChange(''))
  return (
    <div className="relative">
      <TextField
        hiddenLabel
        label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        start={isBusy ? undefined : Search}
        end={(value || onClose) && <IconButton label={onClose ? 'Close search' : 'Clear search'} icon={X} onClick={clear} />}
        {...props}
      />
      {isBusy && <Spinner size="sm" className="absolute left-3.5 top-1/2 -translate-y-1/2" />}
    </div>
  )
}

/** onChange gets true or false. */
export const Checkbox = ({ checked, onChange, className = '', children, ...input }) => (
  <label className={`inline-flex items-center gap-2.5 min-h-[40px] text-sm text-gray-700 dark:text-gray-300 cursor-pointer ${className}`}>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 flex-shrink-0 accent-purple-600" {...input} />
    {children}
  </label>
)

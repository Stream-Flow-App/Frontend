import { Image } from 'lucide-react'
import FilePicker, { PickerSign } from '../common/FilePicker'
import { Cover } from '../common/Picture'

/** The cover of a song or album. `cover` is the address of the one to show, `file` the new one. */
export default function CoverPicker({ label, cover, file, hint = 'PNG or JPG. You can also drop it here.', disabled, onFile }) {
  return (
    <FilePicker
      kind="image"
      label={label}
      title={file?.name || (cover ? 'Current cover' : 'No cover chosen')}
      hint={hint}
      button={cover ? 'Change Cover' : 'Choose Cover'}
      disabled={disabled}
      onFile={onFile}
      picture={cover ? <Cover of={{ cover }} width={160} alt="Cover preview" className="w-20 h-20 rounded-lg flex-shrink-0" /> : <PickerSign icon={Image} />}
    />
  )
}

import { smallImage } from '../../utils/media'
import { capitalize } from '../../utils/text'
import { Chip } from '../common/Button'
import ScrollRow from '../common/ScrollRow'
import { GroupLabel } from '../common/Text'

const Filter = ({ name, children }) => (
  <section>
    <GroupLabel as="h2" className="mb-2 !text-sm">{name}</GroupLabel>
    {children}
  </section>
)

export const ChipFilter = ({ name, items, value, onChange }) => (
  <Filter name={name}>
    <ScrollRow step={200} className="gap-2">
      {items.map((item) => <Chip key={item} active={value === item} aria-pressed={value === item} onClick={() => onChange(item)}>{capitalize(item)}</Chip>)}
    </ScrollRow>
  </Filter>
)

const SHAPES = {
  wide: 'w-32 h-20 sm:w-44 sm:h-24 rounded-2xl text-sm sm:text-base',
  round: 'w-24 h-24 sm:w-28 sm:h-28 rounded-full text-xs sm:text-sm',
}

/** items: [{ name, image }]. Nothing shows when 'all' is the only one. */
export const PictureFilter = ({ name, items, shape, value, onChange }) => items.length > 1 && (
  <Filter name={name}>
    <ScrollRow>
      {items.map((item) => (
        <button
          key={item.name}
          type="button"
          aria-pressed={value === item.name}
          onClick={() => onChange(item.name)}
          className={`group relative flex-shrink-0 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${SHAPES[shape]} ${value === item.name ? 'ring-2 ring-purple-600 ring-offset-2 ring-offset-gray-50 dark:ring-offset-gray-900' : ''}`}
        >
          <img src={smallImage(item.image, 480)} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <span className={`absolute inset-0 flex items-center justify-center p-2 font-bold text-center text-white transition-colors ${value === item.name ? 'bg-black/40' : 'bg-black/50 group-hover:bg-black/40'}`}>{capitalize(item.name)}</span>
        </button>
      ))}
    </ScrollRow>
  </Filter>
)

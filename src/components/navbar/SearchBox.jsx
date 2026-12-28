import { useState } from 'react'
import { useDismiss } from '../../hooks/useDismiss'
import { useSiteSearch } from '../../hooks/useSiteSearch'
import { SearchField } from '../common/Field'
import SearchResults from './SearchResults'

/** The search of the whole site. With onClose it is a layer of its own that can be closed. */
export default function SearchBox({ onClose, autoFocus, className = '' }) {
  const { text, setText, results, isSearching } = useSiteSearch()
  const [isHidden, setIsHidden] = useState(false) // the results, after a press beside them
  const leave = onClose || (() => setIsHidden(true))
  const ref = useDismiss(Boolean(onClose) || Boolean(results && !isHidden), leave)

  const change = (next) => {
    setText(next)
    setIsHidden(false)
  }

  return (
    <div ref={ref} className={`relative ${className}`}>
      <SearchField
        label="Search songs, artists, genres..."
        value={text}
        onChange={change}
        onClose={onClose}
        onFocus={() => setIsHidden(false)}
        isBusy={isSearching}
        autoFocus={autoFocus}
        autoComplete="off"
      />
      {results && !isHidden && <SearchResults results={results} onChoose={leave} />}
    </div>
  )
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { reasonOf } from '../utils/libraryUtils'

/**
 * Loads something for a page. `load` needs a stable identity (useCallback, or a function outside the component).
 * `data` is null until the first answer, and stays on screen while it is read again. A slow answer to an older question is dropped.
 */
export const useLoad = (load, problem = 'This could not be loaded.') => {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const asked = useRef(0)
  const dropAnswers = useCallback(() => { asked.current++ }, [])

  const reload = useCallback(async () => {
    const mine = ++asked.current
    try {
      const found = await load()
      if (mine !== asked.current) return
      setData(found)
      setError('')
    } catch (reason) {
      if (mine === asked.current) setError(reasonOf(reason, problem))
    }
  }, [load, problem])

  useEffect(() => {
    reload()
    return dropAnswers
  }, [reload, dropAnswers])

  return { data, setData, error, reload }
}

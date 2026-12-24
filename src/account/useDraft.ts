import { useRef, useState } from 'react'
import { getOwner } from './account'
import { dropDraft, readDraft, writeDraft } from './drafts'

/**
 * The content of a form. `start` is what it has at first; see drafts.ts for what survives. If `basisOf`
 * leaves something out, the form has to deal with a change of that.
 */
export function useDraft<T extends object>(
  name: string,
  start: () => T,
  basisOf: (first: T) => unknown = first => first
) {
  const [{ owner, basis, first }, setStart] = useState(() => {
    const first = start()
    return { owner: getOwner(), basis: basisOf(first), first }
  })
  const [stored] = useState(() => readDraft<T>(name, owner, basis))
  // With what an older version of the app did not have yet
  const [draft, setDraft] = useState<T>({ ...first, ...stored })
  /** Also for what was called before the last change, such as a request that has taken a while */
  const latest = useRef(draft)
  const [isChanged, setIsChanged] = useState(stored !== null)
  return {
    draft,
    latest,
    /** By the user, at some time */
    isChanged,
    change: (change: Partial<T>): T => {
      latest.current = { ...latest.current, ...change }
      setDraft(latest.current)
      setIsChanged(true)
      writeDraft(name, owner, basis, latest.current)
      return latest.current
    },
    /** The user has seen what the server has now, and goes on with what is typed. */
    goOnWith: (first: T) => {
      setStart({ owner, basis: basisOf(first), first })
      writeDraft(name, owner, basisOf(first), latest.current)
    },
    /** After saving or giving up */
    clear: () => dropDraft(name),
  }
}

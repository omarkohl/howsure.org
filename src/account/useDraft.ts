import { useState } from 'react'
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
  const [{ owner, basis, first }] = useState(() => {
    const first = start()
    return { owner: getOwner(), basis: basisOf(first), first }
  })
  const [draft, setDraft] = useState<T>(() => readDraft(name, owner, basis) ?? first)
  return {
    draft,
    change: (change: Partial<T>) => {
      const next = { ...draft, ...change }
      setDraft(next)
      writeDraft(name, owner, basis, next)
    },
    /** After saving or giving up */
    clear: () => dropDraft(name),
  }
}

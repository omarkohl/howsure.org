import { useEffect, useRef, useState } from 'react'
import { getOwner } from './account'
import { fitsQuickForm, isEmpty, isSavedAs, newKey, toNewClaim, type NewDraft } from './claims'
import { useOffline } from './connection'
import { isHeld, save as saveChange, type Saved } from './delivery'
import { dropFromDevice, dropNew, isOnDevice, keepOnDevice } from './drafts'
import { dropWaiting, findWaiting, putWaiting, type Change } from './outbox'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { forgetTry, noteTry } from './usePrivateAddress'
import { useRequest } from './useRequest'

/** The draft of the form on the start page. "New" goes on with the same one if the user wants more fields. */
export const QUICK = 'quick'

function keep(owner: string, draft: NewDraft): void {
  if (isEmpty(draft)) dropFromDevice(draft.key)
  else keepOnDevice(owner, draft)
}

const isSame = (change: Change, draft: NewDraft) =>
  change.kind === 'new' &&
  JSON.stringify(toNewClaim(change.draft)) === JSON.stringify(toNewClaim(draft))

/** A form for a new prediction, whatever it looks like: nothing gets lost, and nothing is saved twice. */
export function useNewPrediction({
  name,
  start,
  isResult = false,
}: {
  name: string
  start: () => NewDraft
  /** Of "How sure are you?" */
  isResult?: boolean
}) {
  const owner = getOwner()!
  const { draft, latest, isChanged, change } = useDraft(name, start, () => null)
  const offline = useOffline()
  /** Once it was on the device, it stays there, also after a moment without a text */
  const isForDevice = useRef(false)
  useEffect(() => {
    if (!isChanged) return
    // Saved before, and waiting for a connection. A change takes it back until the user saves it again.
    const waiting = isHeld(draft.key) ? null : findWaiting(draft.key)
    if (waiting && isSame(waiting.change, draft)) return
    if (waiting) dropWaiting(draft.key)
    // The start page has no fields for everything, but lists what is on the device
    const isTooLong = name === QUICK && !fitsQuickForm(draft)
    isForDevice.current ||= waiting !== null || offline || isTooLong || isOnDevice(draft.key)
    if (isForDevice.current) keep(owner, draft)
  }, [offline, isChanged, owner, name, draft])
  const { busy, problem, error, run } = useRequest()
  const isOpen = useIsOpen()
  /** The claim of an earlier try, whose answer was lost */
  const [earlier, setEarlier] = useState<string | null>(null)
  const save = (onSaved: (saved: Saved) => void, last: Partial<NewDraft> = {}) =>
    run(async () => {
      setEarlier(null)
      const draft = change(last)
      const { key } = draft
      // For a second try with the same key, if the server refuses this one
      keep(owner, draft)
      if (isResult) noteTry('result', key)
      const saved = await saveChange({ kind: 'new', draft })
      if (saved.kind === 'saved') {
        const { claim } = saved
        forgetTry(key)
        if (!isOpen()) {
          // What was typed since then, in the same form or in another tab, stays under the same key. The
          // next "Save" finds out that this one was saved.
          dropNew<NewDraft>(key, typed => isSavedAs(claim, typed))
          return
        }
        dropNew(key)
        // Another state was saved, by a try before this one or while the user went on typing
        if (!isSavedAs(claim, latest.current)) {
          keep(owner, change({ key: newKey() }))
          setEarlier(claim.id)
          return
        }
      } else if (isOpen()) {
        // With what the user has typed since then. The form closes, so it cannot stay there.
        if (!isSame({ kind: 'new', draft }, latest.current)) {
          putWaiting({
            key,
            owner,
            madeAt: Date.now(),
            change: { kind: 'new', draft: latest.current },
          })
        }
        dropNew(key)
      } else {
        dropNew<NewDraft>(key, typed => isSame({ kind: 'new', draft }, typed))
        return
      }
      onSaved(saved)
    })
  return { draft, change, busy, problem, error, earlier, save }
}

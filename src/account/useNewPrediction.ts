import { useEffect, useRef, useState } from 'react'
import { getOwner } from './account'
import { call } from './api'
import { fitsQuickForm, isEmpty, isSavedAs, newKey, toNewClaim } from './claims'
import type { Claim, NewDraft } from './claims'
import { useOffline } from './connection'
import { dropFromDevice, dropNew, isOnDevice, keepOnDevice } from './drafts'
import { asUser } from './session'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { saveOnce } from './usePrivateAddress'
import { useRequest } from './useRequest'

/** The draft of the form on the start page. "New" goes on with the same one if the user wants more fields. */
export const QUICK = 'quick'

function keep(owner: string, draft: NewDraft): void {
  if (isEmpty(draft)) dropFromDevice(draft.key)
  else keepOnDevice(owner, draft)
}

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
    // The start page has no fields for everything, but lists what is on the device
    const isTooLong = name === QUICK && !fitsQuickForm(draft)
    isForDevice.current ||= offline || isTooLong || isOnDevice(draft.key)
    if (isForDevice.current) keep(owner, draft)
  }, [offline, isChanged, owner, name, draft])
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  /** The claim of an earlier try, whose answer was lost */
  const [earlier, setEarlier] = useState<string | null>(null)
  const save = (onSaved: (claim: Claim) => void) =>
    run(async () => {
      setEarlier(null)
      const { key } = draft
      // For a second try with the same key, also if the user closes the app before the answer is there
      keep(owner, change({}))
      const send = () => asUser(call('post', '/claims', { body: toNewClaim(draft) }))
      const claim = await (isResult ? saveOnce('result', key, send) : send())
      if (!isOpen()) {
        // What was typed since then, in the same form or in another tab, stays under the same key. The next
        // "Save" finds out that this one was saved.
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
      onSaved(claim)
    })
  return { draft, change, busy, error, earlier, save }
}

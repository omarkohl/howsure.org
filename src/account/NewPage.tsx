import { useEffect, useRef, useState } from 'react'
import Link from '../Link'
import { redirect } from '../navigation'
import { freshWager } from '../storage/freshWager'
import { decodeWagerFromHash, encodeWagerToHash } from '../storage/urlHash'
import { asUser } from './session'
import { call } from './api'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import { getOwner } from './account'
import {
  claimPath,
  draftInHash,
  draftOfResult,
  isEmpty,
  isSavedAs,
  newDraft,
  newKey,
  toNewClaim,
  type NewDraft,
} from './claims'
import { useOffline } from './connection'
import { dropFromDevice, dropNew, isOnDevice, keepOnDevice, openKept, readDraft } from './drafts'
import { ExpectedField, MoreFields, NumbersField } from './fields'
import { OfflineNote } from './notes'
import SavedBefore from './SavedBefore'
import { Button, ErrorText, Page, TextArea, TextField } from './ui'
import Unsaved from './Unsaved'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useFitsColumns } from './useMinWidth'
import { saveOnce, usePrivateAddress } from './usePrivateAddress'
import { useRequest } from './useRequest'

/**
 * A new claim with the first numbers of the user. In the address can be a result of "How sure are you?",
 * or which of those that wait on this device it is.
 */
export default function NewPage() {
  const [hash] = useState(window.location.hash)
  const [result] = useState(() => decodeWagerFromHash(hash))
  const { isForeign, key } = usePrivateAddress(result && 'result')
  // A form each: a result does not replace what the user is writing without one
  const [name] = useState(() => {
    const name = `new${result || draftInHash(hash) ? hash : ''}`
    const owner = getOwner()!
    // It can have been changed elsewhere since this tab had it
    const waiting = draftInHash(hash) ?? readDraft<NewDraft>(name, owner, null)?.key
    if (waiting) openKept(waiting, name, owner)
    return name
  })
  if (isForeign) return null
  return (
    <NewForm
      name={name}
      start={result ? () => ({ ...draftOfResult(result), key }) : newDraft}
      isResult={result !== null}
    />
  )
}

function keep(owner: string, draft: NewDraft): void {
  if (isEmpty(draft)) dropFromDevice(draft.key)
  else keepOnDevice(owner, draft)
}

function NewForm({
  name,
  start,
  isResult,
}: {
  name: string
  start: () => NewDraft
  isResult: boolean
}) {
  const owner = getOwner()!
  const { draft, latest, isChanged, change } = useDraft(name, start, () => null)
  const offline = useOffline()
  /** Once it was on the device, it stays there, also after a moment without a text */
  const isForDevice = useRef(false)
  useEffect(() => {
    if (!isChanged) return
    isForDevice.current ||= offline || isOnDevice(draft.key)
    if (isForDevice.current) keep(owner, draft)
  }, [offline, isChanged, owner, draft])
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const fitsColumns = useFitsColumns()
  /** The claim of an earlier try, whose answer was lost */
  const [earlier, setEarlier] = useState<string | null>(null)
  /** Then the user bets on it at once, or is asked whether somebody disagrees */
  const save = (next: 'bet' | 'who') =>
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
      redirect(`${claimPath(claim.id)}#${next}`) // "back" must not lead to an empty form
    })
  return (
    <Page title="What do you think will happen?" wide>
      {isResult && (
        <p className="mt-2 text-gray-700">
          Filled in with your result from “How sure are you?”. Not saved yet.
        </p>
      )}
      <OfflineNote checksFirst>
        Write it down anyway: it stays on this device until you save it. Or use the{' '}
        <Link to="wager" suffix={encodeWagerToHash(freshWager())}>
          calculator
        </Link>{' '}
        and save its link later.
      </OfflineNote>
      <Unsaved except={draft.key}>These are only on this device. Open them to save them.</Unsaved>
      <form
        noValidate
        onKeyDown={toNumbersOnEnter}
        onSubmit={event => {
          event.preventDefault()
          void save('who')
        }}
        className="mt-6 grid gap-x-12 gap-y-6 max-lg:max-w-2xl lg:grid-cols-[3fr_2fr] lg:grid-rows-[auto_1fr]"
      >
        <div className="min-w-0 space-y-6">
          <TextField
            label="Claim"
            placeholder="It will snow on New Year’s Eve"
            autoFocus
            autoComplete="off"
            enterKeyHint="next"
            wide
            value={draft.text}
            onChange={text => change({ text })}
          />
          <NumbersField
            outcomes={draft.outcomes}
            numbers={draft.numbers}
            onChange={numbers => change({ numbers })}
          />
          <ExpectedField
            hint="You are reminded then to say what happened."
            draft={draft}
            onChange={change}
          />
          <TextArea
            label="Why? (optional)"
            value={draft.note}
            onChange={note => change({ note })}
          />
        </div>
        {/* Beside the rest if there is room, and then open: the user can still close it */}
        <details open={fitsColumns} className="min-w-0 lg:row-span-2">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium text-blue-700">
            Other outcomes, details
          </summary>
          <div className="mt-2 space-y-6">
            <MoreFields draft={draft} onChange={change} />
          </div>
        </details>
        <div className="min-w-0 space-y-6">
          {error && <ErrorText>{error}</ErrorText>}
          {earlier && (
            <SavedBefore id={earlier}>
              Your first try was saved, without your last changes.
            </SavedBefore>
          )}
          <div className="flex gap-3">
            <Button submit look="primary" wide>
              {busy ? 'Saving…' : 'Save'}
            </Button>
            <Button wide onClick={() => void save('bet')}>
              Save and bet
            </Button>
          </div>
          <p className="-mt-3 text-sm text-gray-600">
            Only you see a prediction. Bet if somebody here disagrees; you can still make it a wager
            later.
          </p>
        </div>
      </form>
    </Page>
  )
}

import { useState } from 'react'
import { redirect } from '../navigation'
import { decodeWagerFromHash } from '../storage/urlHash'
import { asUser } from './session'
import { call } from './api'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import {
  claimPath,
  draftOfResult,
  isSavedAs,
  newDraft,
  newKey,
  toNewClaim,
  type NewDraft,
} from './claims'
import { MoreFields, NumbersField } from './fields'
import SavedBefore from './SavedBefore'
import { Button, ErrorText, Page, TextArea, TextField } from './ui'
import { useDraft } from './useDraft'
import { saveOnce, usePrivateAddress } from './usePrivateAddress'
import { useRequest } from './useRequest'

/** A new claim with the first numbers of the user. A result of "How sure are you?" is in the address. */
export default function NewPage() {
  const [hash] = useState(window.location.hash)
  const [result] = useState(() => decodeWagerFromHash(hash))
  const { isForeign, key } = usePrivateAddress(result && 'result')
  if (isForeign) return null
  // Two forms: a result does not replace what the user is writing without one
  return result ? (
    <NewForm
      name="result"
      start={() => ({ ...draftOfResult(result), key })}
      basis={hash}
      isResult
    />
  ) : (
    <NewForm name="new" start={newDraft} basis={null} />
  )
}

function NewForm({
  name,
  start,
  basis,
  isResult,
}: {
  name: string
  start: () => NewDraft
  basis: string | null
  isResult?: boolean
}) {
  const { draft, change, clear } = useDraft(name, start, () => basis)
  const { busy, error, run } = useRequest()
  /** The claim of an earlier try, whose answer was lost */
  const [earlier, setEarlier] = useState<string | null>(null)
  const save = () =>
    run(async () => {
      setEarlier(null)
      change({}) // keeps the key for a second try after a reload, also if nothing was typed
      const send = () => asUser(call('post', '/claims', { body: toNewClaim(draft) }))
      const claim = await (isResult ? saveOnce('result', draft.key, send) : send())
      if (!isSavedAs(claim, draft)) {
        change({ key: newKey() })
        setEarlier(claim.id)
        return
      }
      clear()
      redirect(`${claimPath(claim.id)}#who`) // "back" must not lead to an empty form
    })
  return (
    <Page title="What do you think will happen?">
      {isResult && (
        <p className="mt-2 text-gray-700">
          Filled in with your result from “How sure are you?”. Not saved yet.
        </p>
      )}
      <form
        noValidate
        onKeyDown={toNumbersOnEnter}
        onSubmit={event => {
          event.preventDefault()
          void save()
        }}
        className="mt-6 space-y-6"
      >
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
        <TextArea label="Why? (optional)" value={draft.note} onChange={note => change({ note })} />
        <details>
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium text-blue-700">
            Other outcomes, details, expected date
          </summary>
          <div className="mt-2 space-y-6">
            <MoreFields draft={draft} onChange={change} />
          </div>
        </details>
        {error && <ErrorText>{error}</ErrorText>}
        {earlier && (
          <SavedBefore id={earlier}>
            Your first try was saved, without your last changes.
          </SavedBefore>
        )}
        <Button submit look="primary" wide>
          {busy ? 'Saving…' : 'Save'}
        </Button>
      </form>
    </Page>
  )
}

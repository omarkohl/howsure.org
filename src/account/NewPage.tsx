import { useEffect, useEffectEvent, useState, type ReactNode } from 'react'
import Link from '../Link'
import { redirect } from '../navigation'
import { pathFor } from '../routes'
import { decodeWagerFromHash } from '../storage/urlHash'
import { getOwner } from './account'
import {
  againInHash,
  claimPath,
  draftInHash,
  draftOfAgain,
  draftOfResult,
  fitsQuickForm,
  newDraft,
  type BetAgain,
  type Claim,
  type NewDraft,
} from './claims'
import { openKept, readDraft, writeDraft } from './drafts'
import { ExpectedField, MoreFields, NumbersField } from './fields'
import { OfflineNote } from './notes'
import { findWaiting } from './outbox'
import SavedBefore from './SavedBefore'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, Page, TextArea, TextField } from './ui'
import Unsaved from './Unsaved'
import { useLoad } from './useLoad'
import { useFitsColumns } from './useMinWidth'
import { QUICK, useNewPrediction } from './useNewPrediction'
import { usePrivateAddress } from './usePrivateAddress'
import { useWaiting } from './useWaiting'
import Waiting from './Waiting'

/**
 * A new claim with the first numbers of the user. In the address can be a result of "How sure are you?",
 * which of those that wait on this device it is, or a claim that is over, to start with its text.
 */
export default function NewPage() {
  const [hash] = useState(window.location.hash)
  const before = againInHash(hash)
  const [result] = useState(() => (before ? null : decodeWagerFromHash(hash)))
  const { isForeign, key } = usePrivateAddress(result && 'result')
  // A form each: a result does not replace what the user is writing without one
  const [name] = useState(() => {
    const owner = getOwner()!
    const keyIn = (name: string) => readDraft<NewDraft>(name, owner, null)?.key
    const asked = draftInHash(hash)
    const name =
      asked && asked === keyIn(QUICK) ? QUICK : `new${result || asked || before ? hash : ''}`
    // It can have been changed elsewhere since this tab had it
    const kept = asked ?? keyIn(name)
    if (kept) openKept(kept, name, owner)
    const waiting = asked ? findWaiting(asked) : null
    if (waiting?.owner === owner && waiting.change.kind === 'new') {
      writeDraft(name, owner, null, waiting.change.draft)
    }
    return name
  })
  if (isForeign) return null
  if (before) return <AgainForm name={name} id={before} />
  return (
    <NewForm
      name={name}
      start={result ? () => ({ ...draftOfResult(result), key }) : newDraft}
      isResult={result !== null}
    />
  )
}

const TITLE = 'What do you think will happen?'

/** With the text and the people of a claim that is over. That one stays as it is. */
function AgainForm({ name, id }: { name: string; id: string }) {
  // What the user has changed already needs no connection
  const [first, setFirst] = useState(() => readDraft<NewDraft>(name, getOwner(), null))
  if (first) return <NewForm name={name} start={() => first} isAgain />
  return <LoadBefore id={id} onLoaded={claim => setFirst(draftOfAgain(claim))} />
}

function LoadBefore({ id, onLoaded }: { id: string; onLoaded: (claim: Claim) => void }) {
  const { data, error, retry } = useLoad('/claims/{id}', { path: { id } })
  const isPossible = data !== null && (!data.takesPart || data.askAgain !== null)
  const arrived = useEffectEvent(onLoaded)
  useEffect(() => {
    if (data && isPossible) arrived(data)
  }, [data, isPossible])
  const problem = error ?? (data && !isPossible && 'This has no result any more.')
  return (
    <Page title={TITLE} wide>
      {problem ? (
        <div className="mt-6 space-y-3">
          <ErrorText>{problem}</ErrorText>
          {error && <Button onClick={retry}>Try again</Button>}
          <p className="text-gray-700">
            You can also <Link to="new">start with an empty form</Link>.
          </p>
        </div>
      ) : (
        <p className="mt-2 text-gray-700">Loading…</p>
      )}
    </Page>
  )
}

function NewForm({
  name,
  start,
  isResult = false,
  isAgain = false,
}: {
  name: string
  start: () => NewDraft
  isResult?: boolean
  /** Filled in with something that is over, or that somebody else shares */
  isAgain?: boolean
}) {
  const { draft, change, busy, error, earlier, save } = useNewPrediction({ name, start, isResult })
  const fitsColumns = useFitsColumns()
  const saveAndOpen = (form = '') =>
    // "Back" must not lead to an empty form
    save(result =>
      redirect(
        result.kind === 'saved'
          ? claimPath(result.claim.id) + form
          : pathFor('landing', import.meta.env.BASE_URL) // it is in the list there
      )
    )
  const { again } = draft
  // What was different from the usual the last time can be out of date
  const [showsAll] = useState(() => isAgain && !fitsQuickForm(draft))
  const waits = useWaiting().some(({ key }) => key === draft.key)
  return (
    <Page title={TITLE} wide>
      {isAgain && (
        <p className="mt-2 text-gray-700">
          {draft.isOfGroup
            ? 'Filled in with a prediction from a group. Not saved yet.'
            : `Filled in with an earlier ${again ? 'wager' : 'prediction'}. Change what is different this time, for example a date in the text. Not saved yet.`}
        </p>
      )}
      {isResult && (
        <p className="mt-2 text-gray-700">
          Filled in with your result from “How sure are you?”. Not saved yet.
        </p>
      )}
      <OfflineNote checksFirst>
        Save it anyway: it waits on this device and is sent when there is a connection.
      </OfflineNote>
      {waits && (
        <p className="mt-4 text-sm text-gray-900">
          This is saved on this device and waits for a connection. If you change something, save it
          again.
        </p>
      )}
      <Waiting except={draft.key} />
      <Unsaved except={draft.key}>These are only on this device. Open them to save them.</Unsaved>
      <form
        noValidate
        onKeyDown={toNumbersOnEnter}
        onSubmit={event => {
          event.preventDefault()
          void saveAndOpen(again && '#bet')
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
          <TextArea label="Why?" optional value={draft.note} onChange={note => change({ note })} />
        </div>
        {/* Beside the rest if there is room, and then open: the user can still close it */}
        <details open={fitsColumns || showsAll} className="min-w-0 lg:row-span-2">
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
            {again ? (
              <>
                <Button wide onClick={() => void saveAndOpen()}>
                  Save
                </Button>
                <Button submit look="primary" wide>
                  {busy ? 'Saving…' : 'Save and bet'}
                </Button>
              </>
            ) : (
              <>
                <Button submit look="primary" wide>
                  {busy ? 'Saving…' : 'Save'}
                </Button>
                <Button wide onClick={() => void saveAndOpen('#bet')}>
                  Save and bet
                </Button>
              </>
            )}
          </div>
          <Hint>
            {again
              ? whoIsAsked(again)
              : 'Only you see a prediction. Bet if somebody disagrees; you can still make it a wager later.'}
          </Hint>
        </div>
      </form>
    </Page>
  )
}

const Hint = ({ children }: { children: ReactNode }) => (
  <p className="-mt-3 text-sm wrap-anywhere text-gray-600">{children}</p>
)

/** Before the page with the people opens */
function whoIsAsked({ names, missing }: BetAgain): string {
  return [
    'Only you see it until you bet.',
    names.length > 0 &&
      `“Save and bet” opens the form for the bet, with ${names.join(', ')} filled in. You can remove each of them there, and nobody is invited before you send it.`,
    missing.length > 0 && `Not filled in: ${missing.join(', ')}. You can add them there.`,
  ]
    .filter(Boolean)
    .join(' ')
}

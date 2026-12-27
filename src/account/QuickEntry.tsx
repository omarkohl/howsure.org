import type Decimal from 'decimal.js'
import { useState } from 'react'
import Link from '../Link'
import { getOwner } from './account'
import { fitsQuickForm, hashOfDraft, isEmpty, newDraft, type NewDraft } from './claims'
import { useOffline } from './connection'
import { dropDraft, openKept, readDraft } from './drafts'
import { QuickPercent } from './fields'
import { setFirstOfTwo } from './ownNumbers'
import FormCard, { type FormPlace } from './FormCard'
import SavedBefore from './SavedBefore'
import SavedHere, { type Last } from './SavedHere'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, TextField } from '../ui'
import Unsaved from './Unsaved'
import { useFitsColumns } from './useMinWidth'
import { QUICK, useNewPrediction } from './useNewPrediction'
import Waiting from './Waiting'

/** One prediction after the other, without leaving the page. For yes or no; "New" has all fields. */
export default function QuickEntry({ place }: { place: 'start' | 'predictions' }) {
  const [saved, setSaved] = useState<Last | null>(null)
  const count = saved?.count ?? 0
  return (
    <QuickForm
      key={count}
      place={place}
      isNext={count > 0}
      saved={saved}
      onSaved={last => setSaved({ ...last, count: count + 1 })}
    />
  )
}

/** Goes on with what was typed here before, unless "New" has added something that has no field here. */
function openDraft(): void {
  const owner = getOwner()!
  const key = readDraft<NewDraft>(QUICK, owner, null)?.key
  if (key) openKept(key, QUICK, owner)
  const draft = readDraft<NewDraft>(QUICK, owner, null)
  if (draft && !fitsQuickForm(draft)) dropDraft(QUICK) // it is on the device, see useNewPrediction
}

function QuickForm({
  place,
  isNext,
  saved,
  onSaved,
}: {
  place: FormPlace
  /** After another one: the user goes on typing */
  isNext: boolean
  saved: Last | null
  onSaved: (last: Omit<Last, 'count'>) => void
}) {
  useState(openDraft)
  const { draft, change, busy, error, earlier, save } = useNewPrediction({
    name: QUICK,
    start: newDraft,
  })
  const offline = useOffline()
  const fitsColumns = useFitsColumns()
  // On a phone, one field leaves room for what waits below
  const [wasUsed, setWasUsed] = useState(!isEmpty(draft))
  const isOpen = fitsColumns || wasUsed
  const setNumber = (value: Decimal) => change({ numbers: setFirstOfTwo(draft.numbers, value) })
  return (
    <>
      <FormCard title="New prediction" place={place}>
        <form
          noValidate
          aria-label="New prediction"
          onKeyDown={toNumbersOnEnter}
          onFocus={() => setWasUsed(true)}
          onSubmit={event => {
            event.preventDefault()
            void save(result =>
              onSaved({
                key: draft.key,
                text: draft.text.trim(),
                id: result.kind === 'saved' ? result.claim.id : undefined,
              })
            )
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-[1fr_11rem_auto] sm:items-end lg:grid-cols-[1fr_15rem_11rem_auto]">
            <div className="sm:col-span-3 lg:col-span-1">
              <TextField
                label="What do you think will happen?"
                placeholder="It will snow on New Year’s Eve"
                autoFocus={isNext}
                autoComplete="off"
                enterKeyHint="next"
                wide
                value={draft.text}
                onChange={text => change({ text })}
              />
            </div>
            {isOpen && (
              <>
                <QuickPercent
                  label="How likely is it?"
                  name="How likely is it, in percent?"
                  value={draft.numbers[0].probability}
                  onChange={setNumber}
                />
                <TextField
                  label="Result expected"
                  optional
                  type="date"
                  value={draft.expectedOn}
                  onChange={expectedOn => change({ expectedOn })}
                />
                <Button submit look="primary">
                  {busy ? 'Saving…' : 'Save'}
                </Button>
              </>
            )}
          </div>
          {error && <ErrorText>{error}</ErrorText>}
          {earlier && (
            <SavedBefore id={earlier}>
              Your first try was saved, without your last changes.
            </SavedBefore>
          )}
          {isOpen && (
            <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-700">
              {offline && (
                <span>No connection: save it anyway. It is sent when the connection is back.</span>
              )}
              <Link to="new" suffix={isEmpty(draft) ? '' : hashOfDraft(draft.key)}>
                More fields
              </Link>
              <Link to="elicit">Not sure how likely? Find out</Link>
            </p>
          )}
        </form>
      </FormCard>
      <SavedHere saved={saved} canBet />
      <Waiting />
      <Unsaved except={draft.key}>These are only on this device. Open them to save them.</Unsaved>
    </>
  )
}

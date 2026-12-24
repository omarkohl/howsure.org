import Decimal from 'decimal.js'
import { useState } from 'react'
import NumberInput from '../components/NumberInput'
import Link from '../Link'
import { getOwner } from './account'
import { fitsQuickForm, hashOfDraft, isEmpty, newDraft, type Claim, type NewDraft } from './claims'
import { useOffline } from './connection'
import { dropDraft, openKept, readDraft } from './drafts'
import { setFirstOfTwo } from './ownNumbers'
import SavedBefore from './SavedBefore'
import { toNumbersOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, TextField } from './ui'
import Unsaved from './Unsaved'
import { useFitsColumns } from './useMinWidth'
import { QUICK, useNewPrediction } from './useNewPrediction'

/** One prediction after the other, without leaving the page. For yes or no; "New" has all fields. */
export default function QuickEntry({ onSaved }: { onSaved: () => void }) {
  const [saved, setSaved] = useState<{ claim: Claim; count: number } | null>(null)
  const count = saved?.count ?? 0
  return (
    <QuickForm
      key={count}
      isNext={count > 0}
      saved={saved?.claim ?? null}
      onSaved={claim => {
        setSaved({ claim, count: count + 1 })
        onSaved()
      }}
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
  isNext,
  saved,
  onSaved,
}: {
  /** After another one: the user goes on typing */
  isNext: boolean
  saved: Claim | null
  onSaved: (claim: Claim) => void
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
  const probability = draft.numbers[0].probability
  const numberName = 'How likely is it, in percent?'
  return (
    <>
      <form
        noValidate
        aria-label="New prediction"
        onKeyDown={toNumbersOnEnter}
        onFocus={() => setWasUsed(true)}
        onSubmit={event => {
          event.preventDefault()
          void save(onSaved)
        }}
        className="mt-6 space-y-4 rounded-lg border border-gray-200 bg-white p-4"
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
              <div>
                <span aria-hidden="true" className="block text-sm font-medium text-gray-900">
                  How likely is it?
                </span>
                <div className="mt-1 flex items-center gap-3 text-sm text-gray-900">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={probability.toNumber()}
                    onChange={event => setNumber(new Decimal(event.target.value))}
                    aria-label={numberName}
                    className="h-11 min-w-0 flex-1 cursor-pointer"
                  />
                  <span className="flex shrink-0 items-center gap-1">
                    <NumberInput
                      value={probability}
                      onChange={setNumber}
                      min={0}
                      max={100}
                      step={1}
                      aria-label={numberName}
                      className="min-h-11 w-20 rounded-md border border-gray-400 bg-white px-2 text-base font-semibold focus:outline-none data-[focus]:border-blue-500 data-[focus]:ring-2 data-[focus]:ring-blue-500"
                    />
                    %
                  </span>
                </div>
              </div>
              <TextField
                label="Result expected (optional)"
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
              <span>Without a connection, it stays on this device until you save it.</span>
            )}
            <Link to="new" suffix={isEmpty(draft) ? '' : hashOfDraft(draft.key)}>
              More fields
            </Link>
            <Link to="elicit">Not sure how likely? Find out</Link>
          </p>
        )}
      </form>
      <p role="status" className="mt-2 text-sm wrap-anywhere text-gray-900">
        {saved && (
          <>
            “{saved.text}” is saved. Only you see it.{' '}
            <Link to="claims" suffix={`/${saved.id}`}>
              Open it
            </Link>{' '}
            or{' '}
            <Link to="claims" suffix={`/${saved.id}#bet`}>
              bet on it
            </Link>
          </>
        )}
      </p>
      <Unsaved except={draft.key}>These are only on this device. Open them to save them.</Unsaved>
    </>
  )
}

import { t } from '../i18n'
import Decimal from 'decimal.js'
import { useState } from 'react'
import { DEFAULT_STAKES } from '../domain/defaults'
import type { Prediction } from '../domain/wager'
import Link from '../Link'
import { getSavedStakes } from '../storage/stakesPreference'
import { getOwner } from './account'
import { cleanName } from './bets'
import type { NewWager } from './calculator'
import { hashOfDraft, newDraft, newKey, type NewDraft } from './claims'
import { save } from './delivery'
import { keepOnDevice } from './drafts'
import { AmountField, QuickPercent } from './fields'
import FormCard from './FormCard'
import { setFirstOfTwo, toHundredths } from './ownNumbers'
import SavedHere, { type Last } from './SavedHere'
import { toNextOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, TextField } from '../ui'
import Unsaved from './Unsaved'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useFitsColumns } from './useMinWidth'
import { useRequest } from './useRequest'
import Waiting from './Waiting'

interface Draft {
  text: string
  own: Prediction[]
  name: string
  theirs: Prediction[]
  expectedOn: string
  maxBet: Decimal
  /** Null: the same as last time */
  stakes: string | null
}

const start = (): Draft => ({
  text: '',
  own: newDraft().numbers,
  name: '',
  theirs: newDraft().numbers,
  expectedOn: '',
  maxBet: new Decimal(0),
  stakes: null,
})

/** What the server gets. As in the form on the page of a claim, everybody bets the same. */
function toWagerBody(draft: Draft, stakes: string): Omit<NewWager, 'key'> {
  const maxBet = Math.min(draft.maxBet.times(100).round().toNumber(), 1e12)
  return {
    text: draft.text.trim(),
    details: '',
    expectedOn: draft.expectedOn || null,
    outcomes: [t('Yes'), t('No')],
    stakes,
    participants: [
      { name: null, probabilities: toHundredths(draft.own), maxBet },
      { name: cleanName(draft.name), probabilities: toHundredths(draft.theirs), maxBet },
    ],
  }
}

/** The usual wager: yes or no, with one other person. "New" and the page of a claim can do the rest. */
export default function QuickWager() {
  const [saved, setSaved] = useState<Last | null>(null)
  const count = saved?.count ?? 0
  return (
    <>
      <QuickForm
        key={count}
        isNext={count > 0}
        onSaved={last => setSaved({ ...last, count: count + 1 })}
      />
      <SavedHere saved={saved} />
      <Waiting />
      <Unsaved>These are only on this device. Open them to save them.</Unsaved>
    </>
  )
}

function QuickForm({
  isNext,
  onSaved,
}: {
  /** After another one: the user goes on typing */
  isNext: boolean
  onSaved: (last: Omit<Last, 'count'>) => void
}) {
  const { draft, change, clear, isChanged } = useDraft('quick.wager', start, () => null)
  const { busy, error, run } = useRequest()
  const isStillOpen = useIsOpen()
  const fitsColumns = useFitsColumns()
  // On a phone, one field leaves room for the list below
  const [wasUsed, setWasUsed] = useState(isChanged)
  const isOpen = fitsColumns || wasUsed
  const name = draft.name.trim()
  const text = draft.text.trim()
  const stakes = draft.stakes ?? getSavedStakes() ?? DEFAULT_STAKES
  // For "New", which does not know the other person
  const [key] = useState(newKey)
  const keepForNew = () => {
    const { text, own, expectedOn } = draft
    const next: NewDraft = { ...newDraft(), key, text, numbers: own, expectedOn }
    keepOnDevice(getOwner()!, next)
  }

  const send = () =>
    run(async () => {
      const key = newKey()
      const result = await save({ kind: 'wager', body: { key, ...toWagerBody(draft, stakes) } })
      if (!isStillOpen()) return
      clear()
      onSaved({ key, text, id: result.kind === 'saved' ? result.claim.id : undefined })
    })
  return (
    <FormCard title="New wager" place="wagers">
      <form
        noValidate
        aria-label="New wager"
        onKeyDownCapture={toNextOnEnter}
        onFocus={() => setWasUsed(true)}
        onSubmit={event => {
          event.preventDefault()
          void send()
        }}
        className="space-y-4"
      >
        <div className="grid gap-4 lg:grid-cols-[1fr_15rem] lg:items-end">
          <TextField
            label="What do you bet on?"
            placeholder="It will snow on New Year’s Eve"
            autoFocus={isNext}
            autoComplete="off"
            enterKeyHint="next"
            wide
            value={draft.text}
            onChange={text => change({ text })}
          />
          {isOpen && (
            <QuickPercent
              label="How likely is it?"
              name="How likely is it, in percent?"
              value={draft.own[0].probability}
              onChange={value => change({ own: setFirstOfTwo(draft.own, value) })}
            />
          )}
        </div>
        {isOpen && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 sm:items-end lg:grid-cols-[1fr_15rem_11rem]">
              <TextField
                label="Name of the other person"
                autoComplete="off"
                enterKeyHint="next"
                wide
                value={draft.name}
                onChange={name => change({ name })}
              />
              <QuickPercent
                label={name ? `What does ${name} say?` : 'What do they say?'}
                name={`How likely is it for ${name || 'the other person'}, in percent?`}
                value={draft.theirs[0].probability}
                onChange={value => change({ theirs: setFirstOfTwo(draft.theirs, value) })}
              />
              <TextField
                label="Result expected"
                optional
                type="date"
                value={draft.expectedOn}
                onChange={expectedOn => change({ expectedOn })}
              />
            </div>
            <div className="flex flex-wrap items-end gap-4">
              <AmountField maxBet={draft.maxBet} stakes={stakes} onChange={change} />
              <Button submit look="primary">
                {busy ? 'Saving…' : 'Start wager'}
              </Button>
            </div>
            {error && <ErrorText>{error}</ErrorText>}
            <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-700">
              <span>Whoever is further off pays the other, up to this amount.</span>
              <Link
                to="new"
                suffix={text ? hashOfDraft(key) : ''}
                state={() => {
                  if (text) keepForNew()
                }}
              >
                Invite somebody, more people or outcomes
              </Link>
            </p>
          </>
        )}
      </form>
    </FormCard>
  )
}

import { useRef, useState } from 'react'
import NumberInput from '../components/NumberInput'
import PayoutPreview from '../components/PayoutPreview'
import StakesSelector from '../components/StakesSelector'
import { saveStakes } from '../storage/stakesPreference'
import { call } from './api'
import {
  completed,
  draftBetters,
  MAX_GUESTS,
  newBetDraft,
  newGuest,
  rounding,
  toRound,
  toWager,
  type GuestDraft,
} from './bets'
import { ClaimForm, type FormProps } from './ClaimForms'
import { inWords, type Claim } from './claims'
import { NumbersField } from './fields'
import { focusOnMount } from './focusOnMount'
import { toHundredths } from './ownNumbers'
import { toNextOnEnter } from './toNumbersOnEnter'
import { Button, TextArea, TextField } from './ui'
import { useDraft } from './useDraft'

/** After saving a new prediction: is it going to be a wager? */
export function WhoDisagrees({
  claim,
  onBet,
  onSkip,
}: {
  claim: Claim
  onBet: () => void
  onSkip: () => void
}) {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-3 px-4 py-12">
      <p className="text-sm wrap-anywhere text-gray-700">
        “{claim.text}” is saved in your account. Only you see it.
      </p>
      <h1
        ref={focusOnMount}
        tabIndex={-1}
        className="text-2xl font-bold text-gray-900 focus:outline-none"
      >
        Does somebody disagree?
      </h1>
      <Button look="primary" wide onClick={onBet}>
        Bet with people here with me
      </Button>
      <div className="text-center">
        <Button look="quiet" onClick={onSkip}>
          Not now
        </Button>
        <p className="text-sm text-gray-600">
          It stays a prediction. You can make a wager of it at any time.
        </p>
      </div>
    </div>
  )
}

/** Makes a wager of a prediction, with people who need no account: the user types their numbers. */
export function BetForm(props: FormProps) {
  const { claim } = props
  const { draft, change, clear } = useDraft(`bet.${claim.id}`, newBetDraft)
  const bet = completed(claim, draft)
  const { outcomes, own, guests, stakes } = bet
  const guestsRef = useRef<HTMLDivElement>(null)
  // Only at first: from then on, the user opens and closes it
  const [startsOpen] = useState(draft.own !== null || draft.note !== '')

  const changeGuest = (id: number, what: Partial<GuestDraft>) =>
    change({ guests: draft.guests.map(g => (g.id === id ? { ...g, ...what } : g)) })
  const addGuest = () =>
    change({ guests: [...draft.guests, newGuest(Math.max(...guests.map(g => g.id)) + 1)] })
  const removeGuest = (id: number) => {
    guestsRef.current?.focus() // the button is gone
    change({ guests: draft.guests.filter(g => g.id !== id) })
  }

  const send = () =>
    call('post', '/claims/{id}/rounds', { path: { id: claim.id }, body: toRound(bet) })
  return (
    <ClaimForm
      title="What do the others think?"
      submitLabel="Start wager"
      onEnter={toNextOnEnter}
      startsInField
      send={send}
      clear={clear}
      {...props}
    >
      <div>
        <p className="mb-2 text-sm text-gray-700">
          Your prediction is saved. It becomes a wager when you start it here.
        </p>
        <p className="wrap-anywhere text-gray-900">
          You say <strong>{inWords(claim.outcomes, toHundredths(own))}</strong>.
        </p>
        <details open={startsOpen}>
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium text-blue-700">
            Change my numbers, or say why
          </summary>
          <div className="mt-2 space-y-6">
            <NumbersField outcomes={outcomes} numbers={own} onChange={own => change({ own })} />
            <TextArea
              label="Why? (optional)"
              value={draft.note}
              onChange={note => change({ note })}
            />
          </div>
        </details>
      </div>

      <div
        ref={guestsRef}
        role="group"
        aria-label="The others"
        tabIndex={-1}
        className="space-y-6 focus:outline-none"
      >
        {guests.map((guest, i) => {
          const name = guest.name.trim() || `Person ${i + 1}`
          return (
            <div
              key={guest.id}
              role="group"
              aria-label={name}
              className="space-y-3 border-t border-gray-200 pt-4"
            >
              <div className="flex items-end gap-4">
                <div className="min-w-0 flex-1">
                  <TextField
                    label={
                      guests.length === 1
                        ? 'Name of the other person'
                        : `Name of other person ${i + 1}`
                    }
                    autoFocus
                    autoComplete="off"
                    enterKeyHint="next"
                    value={guest.name}
                    onChange={name => changeGuest(guest.id, { name })}
                  />
                </div>
                {guests.length > 1 && (
                  <Button
                    look="quiet"
                    name={`Remove ${name}`}
                    onClick={() => removeGuest(guest.id)}
                  >
                    Remove
                  </Button>
                )}
              </div>
              <p className="text-sm font-medium wrap-anywhere text-gray-900">
                {guest.name.trim() ? `How sure is ${name}?` : 'How sure are they?'}
              </p>
              <NumbersField
                whose={`${name}’s`}
                outcomes={outcomes}
                numbers={guest.numbers}
                onChange={numbers => changeGuest(guest.id, { numbers })}
              />
            </div>
          )
        })}
      </div>
      {guests.length < MAX_GUESTS && (
        <Button wide onClick={addGuest}>
          + Another person
        </Button>
      )}

      <div>
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-sm font-medium text-gray-900">
            Everyone bets at most
            <NumberInput
              value={draft.maxBet}
              onChange={maxBet => change({ maxBet: maxBet.toDecimalPlaces(2) })}
              min={0}
              aria-label="Everyone bets at most"
              className="mt-1 block min-h-11 w-40 rounded-md border border-gray-400 bg-white px-3 text-base focus:outline-none data-[focus]:border-blue-500 data-[focus]:ring-2 data-[focus]:ring-blue-500"
            />
          </label>
          <div className="w-44">
            <StakesSelector
              asField
              value={stakes}
              onChange={next => {
                if (!next) return
                saveStakes(next)
                change({ stakes: next })
              }}
            />
          </div>
        </div>
        <p className="mt-2 text-sm text-gray-600">
          Whoever is further off pays the others, up to this amount.
          {rounding(1 + guests.length, stakes)}
        </p>
      </div>
      <PayoutPreview
        {...toWager(draftBetters(bet))}
        outcomes={outcomes}
        stakes={stakes}
        claim={claim.text}
        resolvedOutcomeId={null}
      />
    </ClaimForm>
  )
}

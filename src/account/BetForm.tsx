import { useRef, useState } from 'react'
import PayoutPreview from '../components/PayoutPreview'
import {
  completed,
  draftBetters,
  MAX_OTHERS,
  newBetDraft,
  newGuest,
  newInvitation,
  rounding,
  toRound,
  toWager,
  type GuestDraft,
  type NewInvitation,
} from './bets'
import { ClaimForm, type FormProps } from './ClaimForms'
import { inWords } from './claims'
import { AmountField, NumbersField } from './fields'
import InviteFields from './InviteFields'
import { toHundredths } from './ownNumbers'
import { WHEN_IT_STARTS } from './startRule'
import { toNextOnEnter } from './toNumbersOnEnter'
import { Button, TextArea, TextField } from './ui'
import { useDraft } from './useDraft'
import { usePresentNumbers } from './useWaiting'

/**
 * Makes a wager of a prediction. The user types the numbers of people who are here; whoever is invited types
 * their own.
 */
export function BetForm(props: FormProps) {
  const { claim } = props
  const { draft, change, clear } = useDraft(
    `bet.${claim.id}`,
    newBetDraft,
    // Drafts of an earlier version of the app do not have `invited`
    ({ guests, maxBet, note, own, stakes }) => ({ own, note, guests, maxBet, stakes })
  )
  const bet = completed(claim, draft, usePresentNumbers(claim))
  const { outcomes, own, guests, invited, stakes } = bet
  const others = guests.length + invited.length
  const invites = invited.length > 0
  const guestsRef = useRef<HTMLDivElement>(null)
  // Only at first: from then on, the user opens and closes it
  const [startsOpen] = useState(draft.own !== null || draft.note !== '')

  const changeGuest = (id: number, what: Partial<GuestDraft>) =>
    change({ guests: draft.guests.map(g => (g.id === id ? { ...g, ...what } : g)) })
  const nextId = Math.max(0, ...[...guests, ...invited].map(p => p.id)) + 1
  const addGuest = () => change({ guests: [...draft.guests, newGuest(nextId)] })
  const changeInvited = (id: number, what: Partial<NewInvitation>) =>
    change({ invited: draft.invited.map(p => (p.id === id ? { ...p, ...what } : p)) })
  const invite = () => {
    const [first] = draft.guests
    const isUntouched = draft.guests.length === 1 && !first.name && first.numbers.length === 0
    change({
      guests: isUntouched ? [] : draft.guests,
      invited: [...draft.invited, { id: nextId, ...newInvitation() }],
    })
  }
  const remove = (id: number) => {
    guestsRef.current?.focus() // the button is gone
    change({
      guests: draft.guests.filter(g => g.id !== id),
      invited: draft.invited.filter(p => p.id !== id),
    })
  }

  return (
    <ClaimForm
      title="What do the others think?"
      submitLabel={invites ? 'Send invitations' : 'Start wager'}
      onEnter={toNextOnEnter}
      startsInField
      change={{ kind: 'bet', claim, body: toRound(bet) }}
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
              label="Why?"
              optional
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
                {others > 1 && (
                  <Button look="quiet" name={`Remove ${name}`} onClick={() => remove(guest.id)}>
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
        {invited.map((person, i) => {
          const name = person.text.trim() || `invited person ${i + 1}`
          return (
            <div
              key={person.id}
              role="group"
              aria-label={`Invited person ${i + 1}`}
              className="space-y-3 border-t border-gray-200 pt-4"
            >
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-gray-900">Invite someone</p>
                {others > 1 && (
                  <Button look="quiet" name={`Remove ${name}`} onClick={() => remove(person.id)}>
                    Remove
                  </Button>
                )}
              </div>
              <InviteFields
                value={person}
                taken={invited.map(p => p.text)}
                onChange={what => changeInvited(person.id, what)}
              />
            </div>
          )
        })}
      </div>
      {others < MAX_OTHERS && (
        <div className="space-y-2">
          <div className="flex gap-3">
            <Button wide onClick={addGuest}>
              + Another person
            </Button>
            <Button wide onClick={invite}>
              + Invite someone
            </Button>
          </div>
          <p className="text-sm text-gray-600">
            Whoever is not here now, or wants to type their own numbers, can be invited.
          </p>
        </div>
      )}

      <div>
        <AmountField
          label={
            !invites
              ? undefined
              : guests.length > 0
                ? 'You and your guests bet at most'
                : 'You bet at most'
          }
          maxBet={draft.maxBet}
          stakes={stakes}
          onChange={change}
        />
        <p className="mt-2 text-sm text-gray-600">
          {invites
            ? `The people you invite choose their own amounts. The lowest one counts for everybody: whoever is further off pays the others, up to that. All numbers, amounts and notes stay hidden until the wager starts. ${WHEN_IT_STARTS}`
            : 'Whoever is further off pays the others, up to this amount.'}
          {rounding(1 + others, stakes)}
        </p>
      </div>
      {!invites && (
        <PayoutPreview
          {...toWager(draftBetters(bet))}
          outcomes={outcomes}
          stakes={stakes}
          claim={claim.text}
          resolvedOutcomeId={null}
        />
      )}
    </ClaimForm>
  )
}

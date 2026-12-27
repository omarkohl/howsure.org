import type { Outcome } from '../domain/wager'
import { guestsOf, knownGuest, type AnswerDraft } from './bets'
import type { Claim } from './claims'
import { AmountField, NumbersField } from './fields'
import { Button } from '../ui'

type Guests = AnswerDraft['guests']

/** People without an account who are in the wager already: only the user can say whether they take part, and with what. */
export default function KnownGuests({
  claim,
  outcomes,
  guests,
  onChange,
}: {
  claim: Claim
  outcomes: Outcome[]
  guests: Guests
  onChange: (guests: Guests) => void
}) {
  return guestsOf(claim).map(({ id, name }) => {
    const guest = guests.find(g => g.id === id)
    const others = guests.filter(g => g.id !== id)
    return (
      <div
        key={id}
        role="group"
        aria-label={name!}
        className="space-y-3 border-t border-gray-200 pt-4"
      >
        <div className="flex items-center justify-between gap-4 text-sm">
          <p className="min-w-0 font-medium wrap-anywhere text-gray-900">
            {guest ? `How sure is ${name}?` : `${name} does not take part.`}
          </p>
          <Button
            look="quiet"
            name={guest ? `${name}: does not take part` : `${name}: takes part`}
            onClick={() => onChange(guest ? others : [...guests, knownGuest(claim, id)])}
          >
            {guest ? 'Does not take part' : 'Takes part'}
          </Button>
        </div>
        {guest && (
          <NumbersField
            whose={`${name}’s`}
            outcomes={outcomes}
            numbers={guest.numbers}
            onChange={numbers => onChange(guests.map(g => (g.id === id ? { ...g, numbers } : g)))}
          />
        )}
        {guest?.maxBet && (
          <AmountField
            label={`${name} bets at most`}
            maxBet={guest.maxBet}
            stakes={claim.stakes!}
            isUnitFixed
            onChange={({ maxBet }) =>
              maxBet && onChange(guests.map(g => (g.id === id ? { ...g, maxBet } : g)))
            }
          />
        )}
      </div>
    )
  })
}

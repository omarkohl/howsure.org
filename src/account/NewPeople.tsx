import { useRef, useState } from 'react'
import type { Outcome } from '../domain/wager'
import {
  newGuest,
  newInvitation,
  type GuestDraft,
  type InvitedDraft,
  type NewInvitation,
} from './bets'
import { NumbersField } from './fields'
import InviteFields from './InviteFields'
import { numbersFor } from './ownNumbers'
import { Button, TextField } from '../ui'

/** People who are not in the wager yet: guests, whose numbers the user types, and those who are invited. */
export default function NewPeople({
  outcomes,
  guests,
  invited = [],
  taken = [],
  room,
  isOptional = false,
  canAddGuests = true,
  canInvite = true,
  onChange,
}: {
  outcomes: Outcome[]
  guests: GuestDraft[]
  invited?: InvitedDraft[]
  /** The usernames of those who take part already */
  taken?: string[]
  /** For how many more there is a place */
  room: number
  /** Others take part already, so the last one can go too */
  isOptional?: boolean
  canAddGuests?: boolean
  canInvite?: boolean
  onChange: (change: { guests?: GuestDraft[]; invited?: InvitedDraft[] }) => void
}) {
  const listRef = useRef<HTMLDivElement>(null)
  const isLast = !isOptional && guests.length + invited.length === 1
  // From an earlier wager, or before a reload. Whoever types the only name can change it, without one more stop for Tab
  const [filledIn] = useState(() => guests.filter(g => g.name).map(g => g.id))
  const changeGuest = (id: number, what: Partial<GuestDraft>) =>
    onChange({ guests: guests.map(g => (g.id === id ? { ...g, ...what } : g)) })
  const nextId = Math.max(0, ...[...guests, ...invited].map(p => p.id)) + 1
  const changeInvited = (id: number, what: Partial<NewInvitation>) =>
    onChange({ invited: invited.map(p => (p.id === id ? { ...p, ...what } : p)) })
  const invite = () => {
    // The first form begins with a person whom the user did not ask for
    const isUntouched =
      !isOptional && guests.length === 1 && !guests[0].name && guests[0].numbers.length === 0
    onChange({
      guests: isUntouched ? [] : guests,
      invited: [...invited, { id: nextId, ...newInvitation() }],
    })
  }
  const remove = (id: number) => {
    listRef.current?.focus() // the button is gone
    onChange({
      guests: isLast ? [newGuest(nextId)] : guests.filter(g => g.id !== id),
      invited: invited.filter(p => p.id !== id),
    })
  }
  return (
    <>
      <div
        ref={listRef}
        role="group"
        aria-label={isOptional ? 'New people' : 'The others'}
        tabIndex={-1}
        className="space-y-6 empty:hidden focus:outline-none"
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
                      isOptional
                        ? 'Name of the new person'
                        : guests.length === 1
                          ? 'Name of the other person'
                          : `Name of other person ${i + 1}`
                    }
                    autoFocus={!guest.name}
                    autoComplete="off"
                    enterKeyHint="next"
                    value={guest.name}
                    onChange={name => changeGuest(guest.id, { name })}
                  />
                </div>
                {(!isLast || filledIn.includes(guest.id)) && (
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
                numbers={numbersFor(outcomes, guest.numbers)}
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
                {/* If it is the only one, an empty row for a guest follows */}
                <Button look="quiet" name={`Remove ${name}`} onClick={() => remove(person.id)}>
                  Remove
                </Button>
              </div>
              <InviteFields
                value={person}
                autoFocus={!person.text}
                taken={[...taken, ...invited.map(p => p.text)]}
                onChange={what => changeInvited(person.id, what)}
              />
            </div>
          )
        })}
      </div>
      {room > 0 && (canAddGuests || canInvite) && (
        <div className="space-y-2">
          <div className="flex gap-3">
            {canAddGuests && (
              <Button wide onClick={() => onChange({ guests: [...guests, newGuest(nextId)] })}>
                + Another person
              </Button>
            )}
            {canInvite && (
              <Button wide onClick={invite}>
                + Invite someone
              </Button>
            )}
          </div>
          {canAddGuests && canInvite && (
            <p className="text-sm text-gray-600">
              Whoever is not here now, or wants to type their own numbers, can be invited.
            </p>
          )}
        </div>
      )}
    </>
  )
}

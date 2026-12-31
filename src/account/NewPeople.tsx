import { t } from '../i18n'
import { useRef } from 'react'
import type { Outcome } from '../domain/wager'
import { cleanName, newGuest, type GuestDraft } from './bets'
import { NumbersField } from './fields'
import { numbersFor } from './ownNumbers'
import { Button, TextField } from '../ui'

/** Guests who are not in the wager yet, whose numbers the user types */
export default function NewPeople({
  outcomes,
  guests,
  room,
  onChange,
}: {
  outcomes: Outcome[]
  guests: GuestDraft[]
  /** For how many more there is a place */
  room: number
  onChange: (guests: GuestDraft[]) => void
}) {
  const listRef = useRef<HTMLDivElement>(null)
  const changeGuest = (id: number, what: Partial<GuestDraft>) =>
    onChange(guests.map(g => (g.id === id ? { ...g, ...what } : g)))
  const nextId = Math.max(0, ...guests.map(p => p.id)) + 1
  const remove = (id: number) => {
    listRef.current?.focus() // the button is gone
    onChange(guests.filter(g => g.id !== id))
  }
  return (
    <>
      <div
        ref={listRef}
        role="group"
        aria-label={t('New people')}
        tabIndex={-1}
        className="space-y-6 empty:hidden focus:outline-none"
      >
        {guests.map((guest, i) => {
          const name = guest.name.trim() || t('Person {value}', { value: i + 1 })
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
                    at={`name:${cleanName(guest.name)}`}
                    label={t('Name of the new person')}
                    autoFocus={!guest.name}
                    autoComplete="off"
                    enterKeyHint="next"
                    value={guest.name}
                    onChange={name => changeGuest(guest.id, { name })}
                  />
                </div>
                <Button
                  look="quiet"
                  name={t('Remove {name}', { name })}
                  onClick={() => remove(guest.id)}
                >
                  {t('Remove')}
                </Button>
              </div>
              <p className="text-sm font-medium wrap-anywhere text-gray-900">
                {guest.name.trim() ? t('How sure is {name}?', { name }) : t('How sure are they?')}
              </p>
              <NumbersField
                at={`numbers:${cleanName(guest.name)}`}
                whose={t('{name}’s', { name })}
                outcomes={outcomes}
                numbers={numbersFor(outcomes, guest.numbers)}
                onChange={numbers => changeGuest(guest.id, { numbers })}
              />
            </div>
          )
        })}
      </div>
      {room > 0 && (
        <Button wide onClick={() => onChange([...guests, newGuest(nextId)])}>
          {t('+ Another person')}
        </Button>
      )}
    </>
  )
}

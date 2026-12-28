import { ViewColumnsIcon } from '@heroicons/react/24/outline'
import { useState } from 'react'
import { t, type Text } from '../i18n'
import Face from '../ui/Face'
import Sheet from '../ui/Sheet'
import { account, guest } from './table/people'
import { keyOf, VALUES, type Bet, type Query, type Row, type Value } from './claimQuery'

const NAMES: Record<Value, Text> = {
  numbers: 'Number',
  score: 'Score',
  payout: 'Won or lost',
}

/** With more, one sees no difference any more */
const MOST = 4

/** Those with whom one can compare, the ones in most wagers first */
function peopleIn(rows: Row[]): Bet[] {
  const found = new Map<string, { bet: Bet; n: number }>()
  for (const bet of rows.flatMap(row => row.bets)) {
    if (bet.isYou || (!bet.name && !bet.username)) continue
    const key = keyOf(bet).toLowerCase()
    found.set(key, { bet, n: (found.get(key)?.n ?? 0) + 1 })
  }
  return [...found.values()].sort((a, b) => b.n - a.n).map(({ bet }) => bet)
}

/** More columns of the table, for whoever wants to compare. Without a choice, there are only those of the user. */
export default function Columns({
  rows,
  query: { show, columns, sort, of },
  onChange,
}: {
  rows: Row[]
  query: Query
  onChange: (change: Partial<Query>) => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const people = peopleIn(rows)
  const isShown = (key: string) => show.some(s => s.toLowerCase() === key.toLowerCase())
  // Somebody without columns cannot be what the order is about
  const change = (what: Partial<Query>) =>
    onChange({
      ...what,
      ...(sort && of && !(what.show ?? show).includes(of) && { sort: null, of: null, down: false }),
    })
  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex min-h-11 items-center gap-1.5 text-sm font-medium text-blue-700 underline"
      >
        <ViewColumnsIcon aria-hidden="true" className="size-5" />
        {show.length > 0 ? t('Columns ({n} compared)', { n: show.length }) : t('Columns')}
      </button>
      <Sheet
        title={t('Columns')}
        isOpen={isOpen}
        closeLabel={t('Done')}
        onClose={() => setIsOpen(false)}
      >
        <div className="space-y-6 overflow-y-auto text-gray-900">
          <fieldset>
            <legend className="font-semibold">{t('Compare with')}</legend>
            <p className="text-sm text-gray-700">
              {people.length === 0
                ? t('Nobody yet: this needs a wager that has started.')
                : t('Up to {n} people, beside your own columns.', { n: MOST })}
            </p>
            <ul className="mt-1">
              {people.map(person => {
                const key = keyOf(person)
                const isOn = isShown(key)
                return (
                  <li key={key}>
                    <label className="flex min-h-12 items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isOn}
                        disabled={!isOn && show.length >= MOST}
                        onChange={() =>
                          change({
                            show: isOn
                              ? show.filter(s => s.toLowerCase() !== key.toLowerCase())
                              : [...show, key],
                          })
                        }
                        className="size-5 shrink-0"
                      />
                      <Face
                        person={
                          person.username ? account(person.username, person.name) : guest(key)
                        }
                        isGuest={person.username === null}
                      />
                      <span className="min-w-0 wrap-anywhere">
                        {person.name ?? person.username}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </fieldset>
          <fieldset>
            <legend className="font-semibold">{t('For each person')}</legend>
            {VALUES.map(value => {
              const present = columns ?? [...VALUES]
              const isOn = present.includes(value)
              return (
                <label key={value} className="flex min-h-11 items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isOn}
                    // One at least
                    disabled={isOn && present.length === 1}
                    onChange={() => {
                      const next = VALUES.filter(v => (v === value ? !isOn : present.includes(v)))
                      onChange({ columns: next.length === VALUES.length ? null : next })
                    }}
                    className="size-5 shrink-0"
                  />
                  {t(NAMES[value])}
                </label>
              )
            })}
          </fieldset>
        </div>
      </Sheet>
    </>
  )
}

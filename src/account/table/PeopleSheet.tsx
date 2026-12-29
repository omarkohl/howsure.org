import { useEffect, useRef, useState, type ReactNode } from 'react'
import { t } from '../../i18n'
import { TextField } from '../../ui'
import Face from '../../ui/Face'
import type { GroupSummary } from '../groups'
import { PLAIN_FIELD } from '../../ui/looks'
import { guest, isFound, isGuest, type Friend } from './people'
import Sheet from '../../ui/Sheet'
import { hasKeyboard } from '../../ui/hasKeyboard'

export const ROW =
  'flex min-h-13 w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-blue-500 focus:outline-none focus-visible:ring-inset aria-pressed:bg-gray-100'

/**
 * Everybody whom the user knows, to search. A name that nobody has can become a guest. It stays open until the user closes
 * it, so that one can choose and add several people.
 */
export default function PeopleSheet({
  title,
  isOpen,
  people,
  chosen,
  describe,
  onToggle,
  onClose,
  extra,
  groups = [],
}: {
  title: string
  isOpen: boolean
  people: Friend[]
  chosen: Friend[]
  /** The line below a name */
  describe?: (friend: Friend) => string
  onToggle: (friend: Friend) => void
  onClose: () => void
  /** Other ways to add somebody, for what is typed */
  extra?: (typed: string, add: (friend: Friend) => void) => ReactNode
  /** To see only the people of one */
  groups?: GroupSummary[]
}) {
  const [search, setSearch] = useState('')
  const [from, setFrom] = useState('')
  const [added, setAdded] = useState<Friend | null>(null)
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (added && hasKeyboard()) field.current?.focus() // for the next name
  }, [added])
  const group = groups.find(g => g.id === from)
  const typed = search.trim()
  const close = () => {
    setSearch('')
    setAdded(null)
    onClose()
  }
  const add = (friend: Friend) => {
    onToggle(friend)
    setSearch('')
    setFrom('')
    setAdded(friend)
  }
  // Whoever was added a moment ago is on top, to see that it has worked
  const all = [...chosen.filter(c => !people.some(p => p.key === c.key)), ...people]
  const found = all.filter(
    f =>
      isFound(typed, f.name, f.username) &&
      (!group || (f.username && group.usernames.includes(f.username)))
  )
  const newGuest = guest(typed)
  const isKnown = all.some(f => f.key === newGuest.key)
  return (
    <Sheet title={title} isOpen={isOpen} closeLabel={t('Done')} onClose={close}>
      <p role="status" className="sr-only">
        {added && t('{name} is chosen.', { name: added.name })}
      </p>
      <TextField
        ref={field}
        label={t('Search, or type a new name')}
        autoComplete="off"
        wide
        data-autofocus={hasKeyboard() || undefined}
        value={search}
        onChange={setSearch}
      />
      {groups.length > 0 && (
        <label className="flex flex-wrap items-center gap-x-3 text-sm font-medium text-gray-900">
          {t('Show people from')}
          <select
            value={from}
            onChange={event => setFrom(event.target.value)}
            className={`${PLAIN_FIELD} min-w-0 flex-1`}
          >
            <option value="">{t('everywhere')}</option>
            {groups.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      )}
      <ul className="-mx-2 min-h-0 overflow-y-auto">
        {found.map(friend => {
          const isOn = chosen.some(c => c.key === friend.key)
          return (
            <li key={friend.key}>
              <button
                type="button"
                aria-pressed={isOn}
                onClick={() => onToggle(friend)}
                className={ROW}
              >
                <Face person={friend} isGuest={isGuest(friend)} className="size-10 text-sm" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium wrap-anywhere text-gray-900">
                    {friend.name}
                  </span>
                  <span className="block text-sm wrap-anywhere text-gray-700">
                    {[
                      isGuest(friend)
                        ? t('guest')
                        : friend.username !== friend.name && friend.username,
                      describe?.(friend),
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </span>
                </span>{' '}
                {isOn && <span className="text-sm text-gray-900">{t('chosen')}</span>}
              </button>
            </li>
          )
        })}
        {typed && !isKnown && (
          <li>
            <button type="button" onClick={() => add(newGuest)} className={ROW}>
              <Face person={newGuest} isGuest className="size-10 text-sm" />
              <span>
                <span className="block font-medium wrap-anywhere text-gray-900">
                  {t('Add {name} as a guest', { name: typed })}
                </span>
                <span className="block text-sm text-gray-700">
                  {t('Without an account. You enter the number together.')}
                </span>
              </span>
            </button>
          </li>
        )}
      </ul>
      {extra?.(typed, add)}
    </Sheet>
  )
}

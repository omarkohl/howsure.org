import { Combobox, ComboboxInput, ComboboxOption, ComboboxOptions } from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/16/solid'
import { useEffect, useId, useRef, useState } from 'react'
import { t } from '../i18n'
import { ErrorText } from '../ui'
import Face from '../ui/Face'
import { PLAIN_FIELD } from '../ui/looks'
import AskName from './table/AskName'
import { checkUsername } from './table/checkUsername'
import { waysToInvite } from './table/invite'
import { guest, isFound, isGuest, type Friend } from './table/people'
import { useIsOpen } from './useIsOpen'

/** So many names at once. Whoever looks for another one types a letter. */
const MOST = 8

/** Finds the friends of the user by name, and adds whoever is new. */
export default function PeopleField({
  label,
  known,
  chosen,
  isFull,
  mayAddGuests = true,
  placeholder = t('Nobody: a prediction'),
  autoFocus = false,
  onChange,
}: {
  label: string
  known: Friend[]
  chosen: Friend[]
  isFull: boolean
  autoFocus?: boolean
  mayAddGuests?: boolean
  /** While nobody is chosen */
  placeholder?: string
  onChange: (people: Friend[]) => void
}) {
  const id = useId()
  const [search, setSearch] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const [nameless, setNameless] = useState('')
  // The list focuses its field a frame after a choice. A new field each time a name is asked for prevents that:
  // the focus belongs to the name then.
  const [timesAsked, setTimesAsked] = useState(0)
  const isOpen = useIsOpen()
  // The answer about a username can come after the next choice
  const present = useRef({ chosen, onChange })
  useEffect(() => {
    present.current = { chosen, onChange }
  })
  const typed = search.trim()
  const free = known.filter(f => !chosen.some(c => c.key === f.key))
  const found = free.filter(f => isFound(typed, f.name, f.username)).slice(0, MOST)
  const isKnown = [...known, ...chosen].some(f => f.key === guest(typed).key)
  const isNew = (friend: Friend) => !known.some(k => k.key === friend.key)
  const options: { friend: Friend; text: string; hint?: string }[] = [
    ...found.map(friend => ({
      friend,
      text: friend.name,
      hint: isGuest(friend)
        ? t('guest')
        : friend.username && friend.username !== friend.name
          ? friend.username
          : undefined,
    })),
    ...(typed && mayAddGuests && !isKnown && !typed.includes('@')
      ? [
          {
            friend: guest(typed),
            text: t('Add {name} as a guest', { name: typed }),
            hint: t('Without an account. You enter the number together.'),
          },
        ]
      : []),
    ...(typed ? waysToInvite(typed).filter(({ friend }) => isNew(friend)) : []),
  ]
  const add = async (friend: Friend | null) => {
    setSearch('')
    setProblem(null)
    if (!friend) return // the list says so too when it closes
    setNameless('')
    if (friend.email && !friend.name) {
      setNameless(friend.email)
      setTimesAsked(times => times + 1)
      return
    }
    // It is there at once, and goes again if nobody has the username
    onChange([...chosen, friend])
    if (!isNew(friend)) return
    const problem = await checkUsername(friend)
    if (!problem || !isOpen()) return
    setProblem(problem)
    present.current.onChange(present.current.chosen.filter(c => c.key !== friend.key))
  }
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-900">
        {label}
      </label>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        {chosen.map(friend => (
          <button
            key={friend.key}
            type="button"
            aria-label={t('Remove {name}', { name: friend.name })}
            onClick={() => onChange(chosen.filter(c => c.key !== friend.key))}
            className="flex min-h-11 max-w-full items-center gap-2 rounded-full bg-gray-100 py-1 pr-3 pl-1.5 text-sm font-medium text-gray-900 hover:bg-gray-200"
          >
            <Face person={friend} isGuest={isGuest(friend)} className="size-8 text-xs" />
            <span className="min-w-0 wrap-anywhere">{friend.name}</span>
            <XMarkIcon aria-hidden="true" className="size-4 shrink-0" />
          </button>
        ))}
        {!isFull && (
          // Enter takes a name here: the form must not go on or save
          <div
            className="relative min-w-44 flex-1"
            onKeyDown={event => {
              if (event.key === 'Enter' && typed) event.stopPropagation()
            }}
          >
            <Combobox
              key={timesAsked}
              immediate
              value={null as Friend | null}
              onChange={friend => void add(friend)}
              by="key"
            >
              <ComboboxInput
                id={id}
                autoFocus={autoFocus}
                autoComplete="off"
                value={search}
                placeholder={chosen.length === 0 ? placeholder : t('Somebody else')}
                onChange={event => setSearch(event.target.value)}
                onBlur={() => setSearch('')}
                className={`${PLAIN_FIELD} w-full text-gray-900 placeholder:text-gray-600`}
              />
              <ComboboxOptions
                modal={false}
                className="absolute top-full left-0 z-20 mt-1 max-h-72 w-full min-w-64 overflow-y-auto rounded-xl bg-white p-1 shadow-xl ring-1 ring-black/10 empty:invisible focus:outline-none"
              >
                {options.map(({ friend, text, hint }) => (
                  <ComboboxOption
                    key={`${friend.key} ${text}`}
                    value={friend}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-gray-900 data-[focus]:bg-blue-100"
                  >
                    <Face person={friend} isGuest={isGuest(friend)} className="size-8 text-xs" />
                    <span className="min-w-0">
                      <span className="block font-medium wrap-anywhere">{text}</span>
                      {hint && <span className="block text-sm text-gray-700">{hint}</span>}
                    </span>
                  </ComboboxOption>
                ))}
              </ComboboxOptions>
            </Combobox>
          </div>
        )}
      </div>
      {nameless && !isFull && (
        <AskName email={nameless} taken={chosen} onDone={friend => void add(friend)} />
      )}
      {problem && <ErrorText>{problem}</ErrorText>}
    </div>
  )
}

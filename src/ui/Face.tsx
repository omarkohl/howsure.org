import { useState } from 'react'
import { t } from '../i18n'
import { usePicture, YOU } from './pictures'

/** Of the user. Not black: that is for what is selected */
const YOUR_COLOR = '#0b5563'

/** Dark enough for white letters, and away from the colors of the table and of the user */
const COLORS = [
  '#1f5fbf',
  '#7a2f8f',
  '#c2185b',
  '#a8480b',
  '#47553b',
  '#b3261e',
  '#4b4fae',
  '#8a5a00',
]

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map(word => [...word][0] ?? '')
    .join('')
    .toUpperCase()

/** The same person always has the same color. Nothing depends on it: the name is beside it. */
const colorOf = (key: string) =>
  COLORS[[...key].reduce((sum, c) => (sum * 31 + c.codePointAt(0)!) % 9973, 7) % COLORS.length]

/** Whoever has an account is a full circle, with a picture if they have one, a guest an empty one with a dashed line. */
export default function Face({
  person,
  isGuest = false,
  className = 'size-8 text-xs',
}: {
  /** Null: the user */
  person: { key: string; name: string } | null
  isGuest?: boolean
  className?: string
}) {
  const picture = usePicture(person ? person.key : YOU)
  // Without a connection, or if it was replaced a moment ago
  const [failed, setFailed] = useState<string | null>(null)
  const look = `flex shrink-0 items-center justify-center rounded-full font-semibold ${className}`
  if (person && isGuest) {
    return (
      <span
        aria-hidden="true"
        className={`${look} border-2 border-dashed border-gray-600 bg-white text-gray-700`}
      >
        {initials(person.name)}
      </span>
    )
  }
  if (picture && picture !== failed) {
    return (
      <img
        src={picture}
        alt=""
        draggable={false}
        onError={() => setFailed(picture)}
        className={`shrink-0 rounded-full object-cover ${className}`}
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: person ? colorOf(person.key) : YOUR_COLOR }}
      className={`${look} text-white`}
    >
      {person ? initials(person.name) : t('You')}
    </span>
  )
}

type Person = { key: string; name: string; username?: string | null }

/** So many fit beside a text */
const MOST = 4

/** Those who take part in something, half behind each other. The names are in the text beside it. */
export function Faces({ people }: { people: (Person | null)[] }) {
  return (
    <span aria-hidden="true" className="isolate flex w-19 shrink-0 pt-0.5">
      {people.slice(0, MOST).map((person, i) => (
        <span
          key={person?.key ?? 'you'}
          style={{ zIndex: MOST - i }}
          className={`relative rounded-full ring-2 ring-white ${i === 0 ? '' : people.length > 3 ? '-ml-4' : '-ml-2'}`}
        >
          <Face
            person={person}
            isGuest={!!person && !person.username}
            className="size-7.5 text-[0.65rem]"
          />
        </span>
      ))}
    </span>
  )
}

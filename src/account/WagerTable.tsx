import { t } from '../i18n'
import TableOf, { type Seat } from '../ui/TableOf'
import { peopleOf, percent, resultInWords, type Claim } from './claims'
import { closestTo, faceOf, shownNumbers } from './shownNumbers'
import { guest } from './table/people'

interface Place extends Seat {
  /** Undefined as long as it is hidden or missing */
  numbers?: number[]
  /** Null: the user may not know */
  isReady: boolean | null
}

function seatsOf(claim: Claim): Place[] {
  const seats: Place[] = shownNumbers(claim).map(({ person, entry }) => ({
    ...{ id: String(person.id), name: person.name, isYou: person.isYou },
    ...faceOf(claim, person),
    ...{ numbers: claim.waiting ? undefined : entry.probabilities, isReady: true },
  }))
  // Before the start, nobody sees what the others have answered, and a group not even who has
  for (const person of claim.waiting ? peopleOf(claim) : []) {
    const { id, name, isYou } = person
    if (seats.some(s => s.id === String(id))) continue
    const isReady = claim.waiting!.people.some(p => p.participant === id) || null
    seats.push({ ...{ id: String(id), name, isYou, isReady }, ...faceOf(claim, person) })
  }
  const invited = (claim.waiting?.invitations ?? []).filter(i => i.state === 'waiting')
  return [
    ...seats,
    ...invited.map(({ id, label }) => ({
      ...{ id: `invited ${id}`, name: label, isYou: false, person: guest(label), isGuest: false },
      isReady: false,
    })),
  ]
}

/** Those who take part, and what each of them thinks */
export default function WagerTable({ claim }: { claim: Claim }) {
  const places = seatsOf(claim)
  const best = closestTo(claim).map(({ person }) => String(person.id))
  const outcome = claim.outcomes.findIndex(o => o.id === claim.result?.outcome)
  return (
    <TableOf
      label={t('Who says what')}
      seats={places.map(place => {
        const isBest = best.includes(place.id)
        const says = <Thought claim={claim} place={place} outcome={outcome} isBest={isBest} />
        return { ...place, isBest, says }
      })}
    >
      <Middle claim={claim} places={places} />
    </TableOf>
  )
}

const BUBBLE =
  'order-first rounded-2xl rounded-bl-sm px-2.5 py-1 leading-tight font-semibold shadow-[0_2px_6px_#0003] lg:px-3.5 lg:text-xl'

function Thought({
  claim,
  place: { numbers, isReady },
  outcome,
  isBest,
}: {
  claim: Claim
  place: Place
  /** What happened, or -1 */
  outcome: number
  isBest: boolean
}) {
  if (!numbers && isReady === null) return null
  if (!numbers) {
    return (
      <span
        className={`${BUBBLE} ${isReady ? 'bg-gray-900 text-white' : 'bg-white text-gray-600'}`}
      >
        {isReady ? t('ready') : t('hm…')}
      </span>
    )
  }
  const isOfTwo = claim.outcomes.length === 2
  // Of two, all say how likely the first one is. Of several, one sees what somebody believes most.
  const shown = outcome >= 0 ? outcome : isOfTwo ? 0 : numbers.indexOf(Math.max(...numbers))
  const { label } = claim.outcomes[shown]
  return (
    <span
      className={`${BUBBLE} max-w-full ${isBest ? 'bg-green-700 text-white' : 'bg-white text-gray-900'}`}
    >
      {percent(numbers[shown])}{' '}
      <span
        className={
          isOfTwo || outcome >= 0 ? 'sr-only' : 'line-clamp-1 text-xs font-normal break-all'
        }
      >
        {label}
      </span>
    </span>
  )
}

/** What happened, or what all of them believe together. The question itself is the heading of the page. */
function Middle({ claim, places }: { claim: Claim; places: Place[] }) {
  if (claim.result) {
    return (
      <p className="line-clamp-3 text-2xl font-semibold wrap-anywhere first-letter:uppercase lg:text-4xl">
        {resultInWords(claim.outcomes, claim.result)}
      </p>
    )
  }
  const known = places.flatMap(s => (s.numbers ? [s.numbers] : []))
  if (known.length < 2 || claim.outcomes.length > 2) {
    return (
      <p aria-hidden="true" className="text-6xl font-semibold lg:text-8xl">
        ?
      </p>
    )
  }
  const mean = known.reduce((sum, numbers) => sum + numbers[0], 0) / known.length
  return (
    <p className="text-sm lg:text-lg">
      {t('together')}
      <strong className="block text-3xl leading-tight lg:text-5xl">
        {Math.round(mean / 100)}%
      </strong>
      <span className="line-clamp-1 break-all">{claim.outcomes[0].label}</span>
    </p>
  )
}

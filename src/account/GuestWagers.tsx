import { listOf, plural, t, translated } from '../i18n'
import type { components } from './api-types'
import { amountInWords } from './bets'
import { DELETED, formatDay, fullName, inTimes, inWords } from './claims'
import { dayOf } from './days'
import { CARD } from './looks'

type Wagers = components['schemas']['GuestWagers']['wagers']

/** What somebody gets from a guest. Enough to tell whether it is one's own, before one takes it for good. */
export default function GuestWagers({ wagers }: { wagers: Wagers }) {
  return (
    <div className={CARD}>
      <h2 id="wagers" className="font-semibold text-gray-900">
        {plural(wagers.length, '1 wager', '{n} wagers')}
      </h2>
      <ul aria-labelledby="wagers" className="mt-2 divide-y divide-gray-200 wrap-anywhere">
        {wagers.map((wager, i) => (
          <li key={i}>
            <Wager wager={wager} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function Wager({ wager }: { wager: Wagers[number] }) {
  const { text, createdAt, madeAt, others, stakes, outcomes, probabilities, maxBet } = wager
  const numbers = inWords(
    outcomes.map((label, id) => ({ id, label })),
    probabilities
  )
  return (
    <div className="py-3">
      <p className="font-medium text-gray-900">{text}</p>
      <p className="text-sm">
        {t('With {names}', {
          names: listOf(
            others.map(person => (person.name ? fullName(person) : translated(DELETED)))
          ),
        })}
        {' · '}
        {madeAt === null
          ? t('Since {day}', { day: formatDay(dayOf(createdAt)) })
          : inTimes(createdAt, madeAt)}
      </p>
      <p className="text-sm text-gray-900">
        {t('You say {numbers}', { numbers })}
        {' · '}
        {t('Bets up to {amount}', { amount: amountInWords(maxBet, stakes) })}
      </p>
    </div>
  )
}

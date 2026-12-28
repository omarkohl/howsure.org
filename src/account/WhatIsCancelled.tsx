import { t, listOf } from '../i18n'
import { amountInWords, stakeOf } from './bets'
import { peopleOf, type Claim, type Person } from './claims'
import { settlementsWithoutBet, type Round } from './proposals'
import { Payments } from './WhatFollows'

/** What goes with the bet, before somebody proposes to cancel it or agrees to it. */
export default function WhatIsCancelled({ claim, round }: { claim: Claim; round: Round }) {
  const stakes = claim.stakes!
  const most = amountInWords(stakeOf(round), stakes)
  const people = peopleOf(claim).filter(({ id }) =>
    round.participants.some(p => p.participant === id)
  )
  const names = listOf(people.map(p => p.name))
  const inWords = (payout: number, { name, isYou }: Person) => {
    const values = { name, amount: amountInWords(Math.abs(payout), stakes) }
    if (isYou) {
      if (payout === 0) return t('You win and lose nothing')
      return payout > 0 ? t('You win {amount}', values) : t('You lose {amount}', values)
    }
    if (payout === 0) return t('{name} wins and loses nothing', values)
    return payout > 0 ? t('{name} wins {amount}', values) : t('{name} loses {amount}', values)
  }
  const isPaid = round.counts && claim.result !== null && claim.result.outcome !== null
  return (
    <div className="space-y-2 text-sm wrap-anywhere text-gray-700">
      <p>
        {t('{names} bet up to {amount} each.', { names, amount: most })}{' '}
        {isPaid
          ? t('If it is cancelled, this goes:')
          : claim.result
            ? t('With the present result, nobody wins or loses anything there.')
            : t('If it is cancelled, nobody can win or lose that.')}
      </p>
      {isPaid && (
        <>
          <ul aria-label={t('What goes')} className="space-y-1 text-gray-900">
            {people.map(person => (
              <li key={person.id}>
                {inWords(
                  round.participants.find(p => p.participant === person.id)!.payout!,
                  person
                )}
              </li>
            ))}
          </ul>
          <p>{t('After that:')}</p>
          <Payments
            claim={claim}
            settlements={settlementsWithoutBet(claim)}
            label={t('Who would have to pay')}
          />
        </>
      )}
      <p>{t('Everybody goes on seeing the numbers, and they still count for the own scores.')}</p>
    </div>
  )
}

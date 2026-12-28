import Trans from '../i18n/Trans'
import { t, listOf } from '../i18n'
import { amountInWords } from './bets'
import { formatTime, peopleOf, type Claim } from './claims'
import { paysInWords } from './payments'
import { lateRounds, settlementsOf, type Proposed, type Transfer } from './proposals'

/** Who would have to pay whom, in words. */
export function Payments({
  claim,
  settlements,
  label,
}: {
  claim: Claim
  settlements: Transfer[]
  label: string
}) {
  const person = (id: number) => peopleOf(claim).find(p => p.id === id)!
  const paid = claim.settlements
    .filter(s => s.receivedAt !== null)
    .map(
      s =>
        `${paysInWords(person(s.from), person(s.to), true)} ${amountInWords(s.amount, claim.stakes!)}`
    )
  const counted = paid.length > 0 && (
    <p className="pt-1 text-sm wrap-anywhere text-gray-700">
      {t('This counts what is received already: {names}.', { names: listOf(paid) })}
    </p>
  )
  if (settlements.length === 0) {
    return (
      <>
        <p className="pt-2 text-base text-gray-900">
          {counted ? t('Nothing is left to pay.') : t('Nobody has to pay.')}
        </p>
        {counted}
      </>
    )
  }
  return (
    <>
      <ul aria-label={label} className="space-y-1 pt-2 text-base text-gray-900">
        {settlements.map(s => {
          const from = person(s.from)
          const to = person(s.to)
          return (
            <li key={`${s.from}-${s.to}`} className="wrap-anywhere">
              {paysInWords(from, to, false)}{' '}
              <strong>{amountInWords(s.amount, claim.stakes!)}</strong>
            </li>
          )
        })}
      </ul>
      {counted}
    </>
  )
}

/** What a result means for everybody, before they propose it or agree to it. */
export default function WhatFollows({ claim, result }: { claim: Claim; result: Proposed }) {
  if (result.outcome === null && claim.settlements.some(s => s.receivedAt !== null)) {
    return (
      <>
        <p className="pt-2 text-base text-gray-900">
          {t(
            'Without a valid result, nothing counts, and there are no scores. What was paid goes back:'
          )}
        </p>
        <Payments
          claim={claim}
          settlements={settlementsOf(claim, result)}
          label={t('Who would have to pay')}
        />
      </>
    )
  }
  if (result.outcome === null) {
    return (
      <p className="pt-2 text-base text-gray-900">
        {t('Nobody has to pay, and there are no scores: without a valid result, nothing counts.')}
      </p>
    )
  }
  return (
    <>
      <Payments
        claim={claim}
        settlements={settlementsOf(claim, result)}
        label={t('Who would have to pay')}
      />
      {lateRounds(claim, result.knownAt).map(round => (
        <p key={round.number}>
          <Trans
            text="The wager started on {time}, when the result was known already. {strong}"
            time={formatTime(round.revealedAt)}
            strong={
              <strong className="font-semibold text-gray-900">
                {result.allRounds ? t('It would count all the same.') : t('So it would not count.')}
              </strong>
            }
          />
        </p>
      ))}
    </>
  )
}

import { t } from '../i18n'
import { amountInWords } from './bets'
import { formatTime, peopleOf, type Claim } from './claims'
import { markName, paysInWords, transferInWords } from './payments'
import { Button } from '../ui'

export type OnMark = (settlement: Claim['settlements'][number], isReceived: boolean) => void

/** Who pays whom, and what is received already. */
export default function PaymentsNow({
  claim,
  onMark,
}: {
  claim: Claim
  /** Null without a connection */
  onMark: OnMark | null
}) {
  const people = peopleOf(claim)
  const person = (id: number) => people.find(p => p.id === id)!
  const received = claim.settlements.filter(s => s.receivedAt !== null)
  const open = claim.settlements.filter(s => s.receivedAt === null)
  const line = (s: Claim['settlements'][number]) => {
    const from = person(s.from)
    const to = person(s.to)
    const amount = amountInWords(s.amount, claim.stakes!)
    const isDone = s.receivedAt !== null
    const isForOther = !isDone && !s.mayMark && from.isYou
    const isGuest = claim.participants.some(p => p.id === s.to && p.kind === 'guest')
    const what = transferInWords(amount, from, to)
    return (
      <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-4">
        <div className="min-w-0 py-1">
          <p className="text-base wrap-anywhere text-gray-900">
            {paysInWords(from, to, isDone)} <strong>{amount}</strong>
          </p>
          {isDone && (
            <p>
              {from.isYou
                ? t('Paid on {time}', { time: formatTime(s.receivedAt!) })
                : t('Received on {time}', { time: formatTime(s.receivedAt!) })}
            </p>
          )}
          {isForOther && (
            <p className="wrap-anywhere">
              {isGuest
                ? t('Whoever has made the wager says when it has arrived.')
                : t('{name} says when it has arrived.', { name: to.name })}
            </p>
          )}
        </div>
        {s.mayMark && onMark && (
          <Button
            look={isDone ? 'quiet' : 'secondary'}
            name={`${markName(from, isDone)}: ${what}`}
            onClick={() => onMark(s, !isDone)}
          >
            {markName(from, isDone)}
          </Button>
        )}
      </li>
    )
  }
  return (
    <div className="space-y-1 pt-2">
      {received.length > 0 && (
        <ul aria-label={t('What is paid')} className="space-y-1">
          {received.map(line)}
        </ul>
      )}
      {received.length > 0 && open.length > 0 && (
        <p className="pt-1">{t('What is received counts already. This is still to pay:')}</p>
      )}
      {open.length > 0 ? (
        <ul aria-label={t('Who pays')} className="space-y-1">
          {open.map(line)}
        </ul>
      ) : (
        claim.result && (
          <p className="text-base text-gray-900">
            {received.length > 0 ? t('Nothing is left to pay.') : t('Nobody has to pay.')}
          </p>
        )
      )}
    </div>
  )
}

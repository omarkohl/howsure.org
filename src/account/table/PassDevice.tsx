import Decimal from 'decimal.js'
import { useState } from 'react'
import { t } from '../../i18n'
import type { Outcome } from '../../domain/wager'
import { problemOfInvitation } from '../checks'
import type { GuestBet } from '../claims'
import { NumbersField } from '../fields'
import { focusOnMount } from '../focusOnMount'
import { numbersFor } from '../ownNumbers'
import { Button, ErrorText, TextField } from '../../ui'
import Bubble from '../../ui/Bubble'
import { QUESTION } from '../../ui/seats'
import Split from '../../ui/Split'
import TableOf, { type Seat } from '../../ui/TableOf'
import { AmountPicker } from './BetFields'
import type { Friend } from './people'

/**
 * What one guest after the other says. Often the user only asks them, or writes down what is agreed already. Handing
 * over the device is the more honest way, as nobody sees the numbers of the others.
 */
export default function PassDevice({
  text,
  outcomes,
  guests,
  isYouIn = true,
  stakes,
  submitLabel = t('Save wager'),
  busy,
  error,
  onDone,
  onCancel,
}: {
  text: string
  outcomes: Outcome[]
  guests: Friend[]
  /** Not if the user only writes down a wager between others */
  isYouIn?: boolean
  stakes: string
  submitLabel?: string
  busy: boolean
  error: string | null
  onDone: (bets: Record<string, GuestBet>) => void
  onCancel: () => void
}) {
  const [said, setSaid] = useState<Record<string, GuestBet>>({})
  const [problem, setProblem] = useState('')
  const [index, setIndex] = useState(0)
  const guest = guests[index]
  const isLast = index === guests.length - 1
  const bet: GuestBet = {
    numbers: numbersFor(outcomes, said[guest.key]?.numbers ?? []),
    // Empty at first: the amount of the user is hidden too
    maxBet: said[guest.key]?.maxBet ?? new Decimal(0),
    email: said[guest.key]?.email,
  }
  const change = (what: Partial<GuestBet>) => setSaid({ ...said, [guest.key]: { ...bet, ...what } })
  const next = () => {
    if (bet.maxBet.lessThan('0.01')) return setProblem(t('Say how much is at stake.'))
    const email = bet.email?.trim()
    const wrong = email ? problemOfInvitation({ kind: 'email', text: email }) : null
    if (wrong) return setProblem(wrong)
    setProblem('')
    const all = { ...said, [guest.key]: bet }
    setSaid(all)
    if (isLast) onDone(all)
    else setIndex(index + 1)
  }
  const seats: Seat[] = [
    ...(isYouIn
      ? [
          {
            id: 'you',
            name: t('You'),
            isYou: true,
            person: null,
            says: <Bubble isDark>{t('ready')}</Bubble>,
          },
        ]
      : []),
    ...guests.map((g, i) => ({
      ...{ id: g.key, name: g.name, isYou: false, isGuest: true, person: g },
      isBest: i === index,
      says: (
        <Bubble isDark={i < index}>{i < index ? t('ready') : i === index ? '?' : t('hm…')}</Bubble>
      ),
    })),
  ]
  return (
    <Split
      key={guest.key}
      table={
        <TableOf label={t('Who takes part')} seats={seats}>
          <p className={QUESTION}>{text}</p>
        </TableOf>
      }
      form={{
        onSubmit: event => {
          event.preventDefault()
          next()
        },
      }}
      foot={
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <Button submit wide look="primary">
              {busy ? t('Saving…') : isLast ? submitLabel : t('Next person')}
            </Button>
          </div>
          <div className="shrink-0">
            <Button look="quiet" onClick={onCancel}>
              {t('Back to the form')}
            </Button>
          </div>
        </div>
      }
    >
      <h1
        ref={focusOnMount}
        tabIndex={-1}
        className="text-2xl font-semibold wrap-anywhere text-gray-900 focus:outline-none"
      >
        {t('What does {name} say?', { name: guest.name })}
      </h1>
      <p className="mt-2 text-gray-700">
        {t('Ask {name}, and type in the answers.', { name: guest.name })}{' '}
        {isYouIn
          ? t(
              'Or hand over the device, so that both of you answer without knowing the number of the other. That is the most honest way.'
            )
          : t(
              'Or hand over the device, so that nobody hears the number before all have said theirs.'
            )}
      </p>
      <div className="mt-6 space-y-7">
        <div>
          <h2 className="font-semibold text-gray-900">{t('How likely is it?')}</h2>
          <NumbersField
            whose={t('{name}’s', { name: guest.name })}
            outcomes={outcomes}
            numbers={bet.numbers}
            onChange={numbers => change({ numbers })}
          />
        </div>
        <section aria-label={t('What is at stake?')} className="space-y-3">
          <h2 className="font-semibold text-gray-900">{t('What is at stake?')}</h2>
          <AmountPicker
            maxBet={bet.maxBet}
            stakes={stakes}
            isUnitFixed
            onChange={({ maxBet }) => maxBet && change({ maxBet })}
          />
          <p className="text-sm text-gray-600">
            {t('Everyone chooses an amount. The lowest one counts for everybody.')}
          </p>
        </section>
        <TextField
          label={t('Email address of {name}', { name: guest.name })}
          optional
          hint={t(
            'We send a link with which {name} can join later. You can also send it yourself, or leave it.',
            { name: guest.name }
          )}
          type="email"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={bet.email ?? ''}
          onChange={email => change({ email })}
        />
        {(problem || error) && <ErrorText>{problem || error}</ErrorText>}
      </div>
    </Split>
  )
}

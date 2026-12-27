import Decimal from 'decimal.js'
import { useState } from 'react'
import { t } from '../../i18n'
import type { Outcome } from '../../domain/wager'
import type { GuestBet } from '../claims'
import { NumbersField } from '../fields'
import { focusOnMount } from '../focusOnMount'
import { numbersFor } from '../ownNumbers'
import { Button, ErrorText, FormButtons, Page } from '../../ui'
import Face from '../../ui/Face'
import { AmountPicker } from './BetFields'
import type { Friend } from './people'

/** One guest after the other says a number and an amount, on this device. Nobody sees those of the others. */
export default function PassDevice({
  text,
  outcomes,
  guests,
  stakes,
  busy,
  error,
  onDone,
  onCancel,
}: {
  text: string
  outcomes: Outcome[]
  guests: Friend[]
  stakes: string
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
  }
  const change = (what: Partial<GuestBet>) => setSaid({ ...said, [guest.key]: { ...bet, ...what } })
  const next = () => {
    if (bet.maxBet.lessThan('0.01')) return setProblem(t('Say how much is at stake.'))
    setProblem('')
    const all = { ...said, [guest.key]: bet }
    setSaid(all)
    if (isLast) onDone(all)
    else setIndex(index + 1)
  }
  return (
    <Page
      key={guest.key}
      title={t('Give the device to {name}', { name: guest.name })}
      headingRef={focusOnMount}
    >
      <form
        noValidate
        onSubmit={event => {
          event.preventDefault()
          next()
        }}
        className="mt-6 space-y-6"
      >
        <div className="flex items-center gap-4 rounded-2xl bg-white p-4">
          <Face person={guest} isGuest className="size-14 text-lg" />
          <p className="min-w-0 text-lg font-semibold wrap-anywhere text-gray-900">{text}</p>
        </div>
        <p className="text-gray-700">
          {t('{name}, how likely is it? Nobody sees your number before all have said theirs.', {
            name: guest.name,
          })}
        </p>
        <NumbersField
          whose={t('{name}’s', { name: guest.name })}
          outcomes={outcomes}
          numbers={bet.numbers}
          onChange={numbers => change({ numbers })}
        />
        <section aria-label={t('What is at stake?')} className="space-y-3">
          <h2 className="font-semibold text-gray-900">{t('What is at stake?')}</h2>
          <AmountPicker
            maxBet={bet.maxBet}
            stakes={stakes}
            isUnitFixed
            onChange={({ maxBet }) => maxBet && change({ maxBet })}
          />
          <p className="text-sm text-gray-600">
            {t(
              'Everyone chooses an amount, and nobody sees it. The lowest one counts for everybody.'
            )}
          </p>
        </section>
        {(problem || error) && <ErrorText>{problem || error}</ErrorText>}
        <FormButtons>
          <Button submit look="primary">
            {busy ? t('Saving…') : isLast ? t('Show all numbers') : t('Next person')}
          </Button>
          <Button look="quiet" onClick={onCancel}>
            {t('Back to the form')}
          </Button>
        </FormButtons>
      </form>
    </Page>
  )
}

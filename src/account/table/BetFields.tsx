import Decimal from 'decimal.js'
import { useState } from 'react'
import { listOf, plural, t } from '../../i18n'
import { outsidersOf, type Friend } from './people'
import { isDiscreteStake } from '../../domain/stakes'
import { rounding } from '../bets'
import type { NewBet } from '../claims'
import { AmountField, UnitField } from '../fields'
import type { GroupSummary } from '../groups'
import Help from '../help/Help'
import Why from '../../learn/Why'
import Pills from '../../ui/Pills'

const QUICK_MONEY = [2, 5, 10, 20]
const QUICK_THINGS = [1, 2, 3, 5]

/** How much is at stake: a few usual amounts, and a field for any other one */
export function StakeFields({
  bet,
  stakes,
  onChange,
}: {
  bet: NewBet
  /** The unit, also if the user has not chosen it */
  stakes: string
  onChange: (change: Partial<NewBet>) => void
}) {
  return (
    <section aria-label={t('What is at stake?')} className="space-y-3">
      <div className="flex items-baseline justify-between gap-4">
        <div className="font-semibold text-gray-900">
          <h2 className="inline">{t('What is at stake?')}</h2>
          <Help topic="stake" />
        </div>
        <Why lesson="why" text="Why a stake?" />
      </div>
      {bet.isOfOthers ? (
        <UnitField stakes={stakes} onChange={stakes => onChange({ stakes })} />
      ) : (
        <AmountPicker maxBet={bet.maxBet} stakes={stakes} onChange={onChange} />
      )}
      <p className="text-sm text-gray-600">
        {bet.isOfOthers ? (
          t('Each of them chooses an amount. The lowest one counts for everybody.')
        ) : (
          <>
            {t('Whoever is further off pays the others, up to this amount.')}{' '}
            {t('The others choose their own amounts. The lowest one counts for everybody.')}
            {rounding(1 + bet.people.length, stakes)}
          </>
        )}
      </p>
    </section>
  )
}

/** What one person bets at most: one tap for a usual amount */
export function AmountPicker({
  label = t('You bet at most'),
  isUnitFixed,
  ...amount
}: Parameters<typeof AmountField>[0]) {
  const usual = isDiscreteStake(amount.stakes) ? QUICK_THINGS : QUICK_MONEY
  return (
    <>
      <Pills
        label={t('Usual amounts')}
        options={usual.map(n => ({ value: String(n), name: String(n) }))}
        value={amount.maxBet.toString()}
        onChange={n => amount.onChange({ maxBet: new Decimal(n) })}
      />
      <AmountField label={label} isUnitFixed={isUnitFixed} {...amount} />
    </>
  )
}

/** So many without a further tap */
const FEW = 3

export function GroupsOfBet({
  bet: { people, table, groups: chosen },
  groups,
  fitting,
  seenBy,
  onChange,
}: {
  bet: NewBet
  groups: GroupSummary[]
  fitting: GroupSummary[]
  seenBy: GroupSummary[]
  onChange: (groups: GroupSummary[]) => void
}) {
  const home = groups.find(g => g.id === table)
  return (
    <GroupChoice
      key={people.map(p => p.key).join()}
      fitting={fitting}
      chosen={seenBy.map(g => g.id)}
      outsiders={chosen ? [] : outsidersOf(home, people)}
      onChange={onChange}
    />
  )
}

/** Which groups see the wager. Only those with everybody in it are there to choose. */
function GroupChoice({
  fitting,
  chosen,
  outsiders,
  onChange,
}: {
  fitting: GroupSummary[]
  /** Why the group at whose table the user sat is not chosen */
  outsiders: Friend[]
  /** The ids */
  chosen: string[]
  onChange: (groups: GroupSummary[]) => void
}) {
  const [showsAll, setShowsAll] = useState(false)
  // What is chosen at first comes first. After that, nothing moves
  const [first] = useState(chosen)
  if (fitting.length === 0) return null
  const ordered = [
    ...fitting.filter(g => first.includes(g.id)),
    ...fitting.filter(g => !first.includes(g.id)),
  ]
  const shown = ordered.filter((g, i) => showsAll || i < FEW || chosen.includes(g.id))
  return (
    <fieldset className="space-y-2">
      <legend className="font-semibold text-gray-900">{t('Who else can see it?')}</legend>
      <div className="flex flex-wrap gap-x-6">
        {shown.map(group => (
          <label key={group.id} className="flex min-h-11 items-center gap-2 text-gray-900">
            <input
              type="checkbox"
              checked={chosen.includes(group.id)}
              onChange={({ target }) =>
                onChange(
                  fitting.filter(g => (g.id === group.id ? target.checked : chosen.includes(g.id)))
                )
              }
              className="size-5 shrink-0"
            />
            <span className="min-w-0 wrap-anywhere">{group.name}</span>
          </label>
        ))}
        {shown.length < fitting.length && (
          <button
            type="button"
            onClick={() => setShowsAll(true)}
            className="min-h-11 text-sm font-medium text-blue-700 underline"
          >
            {t('{n} more', { n: fitting.length - shown.length })}
          </button>
        )}
      </div>
      <p className="text-sm text-gray-600">
        {chosen.length > 0
          ? t(
              'All members of the group see the wager, its numbers and your note, but only after the start.'
            )
          : t('Only the people in the wager see it.')}{' '}
        {outsiders.length > 0 &&
          plural(
            outsiders.length,
            '{names} is not in your group, so no group is chosen. A wager does not add anybody to a group.',
            '{names} are not in your group, so no group is chosen. A wager does not add anybody to a group.',
            { names: listOf(outsiders.map(p => p.name)) }
          )}
        <Help topic="groups" />
      </p>
    </fieldset>
  )
}

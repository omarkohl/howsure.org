import Decimal from 'decimal.js'
import { getStakeName, isDiscreteStake } from '../domain/stakes'
import { t, type Text } from '../i18n'
import { saveStakes } from '../storage/stakesPreference'
import Pills from '../ui/Pills'
import FieldError from '../ui/FieldError'
import StepButton from '../ui/StepButton'
import NumberInput from './NumberInput'
import StakesSelector from './StakesSelector'

const QUICK_MONEY = [2, 5, 10, 20]
/** 20 cookies are a lot */
const QUICK_THINGS = [1, 2, 3, 5]

const AMOUNT_STEPS: { step: number; text: string; name: Text; isExtra?: boolean }[] = [
  { step: -5, text: '−5', name: '5 less', isExtra: true },
  { step: -1, text: '−1', name: '1 less' },
  { step: 1, text: '+1', name: '1 more' },
  { step: 5, text: '+5', name: '5 more', isExtra: true },
]

/**
 * How much is at stake, and in which unit. The unit is remembered for the next time. In a wager of somebody
 * else it is given.
 */
export function AmountField({
  label = t('Everyone bets at most'),
  name = label,
  maxBet,
  stakes,
  isUnitFixed = false,
  withSteps = false,
  at = 'amount',
  onChange,
}: {
  label?: string
  /** For screen readers, if there are several with this label */
  name?: string
  maxBet: Decimal
  stakes: string
  isUnitFixed?: boolean
  /** Buttons that make it a bit more or less */
  withSteps?: boolean
  /** The name under which the form has a problem with it */
  at?: string
  onChange: (change: { maxBet?: Decimal; stakes?: string }) => void
}) {
  const steps = AMOUNT_STEPS.map(({ step, text, name, isExtra }) => (
    <StepButton
      key={step}
      {...{ text, isExtra }}
      name={t(name)}
      tabIndex={-1} // the arrow keys do the same in the field
      isBlocked={step < 0 && maxBet.isZero()}
      onClick={() => onChange({ maxBet: Decimal.max(0, maxBet.plus(step)) })}
    />
  ))
  return (
    <div className="@container flex flex-wrap items-end gap-2">
      <label className="text-sm font-medium text-gray-900">
        {label}
        <NumberInput
          value={maxBet}
          onChange={maxBet => onChange({ maxBet: maxBet.toDecimalPlaces(2) })}
          min={0}
          aria-label={name}
          className={`mt-1 block min-h-11 ${withSteps ? 'w-28' : 'w-40'} rounded-md border border-gray-400 bg-white px-3 text-base focus:outline-none data-[focus]:border-blue-500 data-[focus]:ring-2 data-[focus]:ring-blue-500`}
        />
      </label>
      {withSteps && <div className="flex gap-1">{steps}</div>}
      {isUnitFixed ? (
        <span className="flex min-h-11 items-center text-sm text-gray-900">
          {getStakeName(stakes)}
        </span>
      ) : (
        <UnitField stakes={stakes} isNarrow={withSteps} onChange={stakes => onChange({ stakes })} />
      )}
      <FieldError at={at} />
    </div>
  )
}

/** In what the bet is. The next one starts with it. */
export function UnitField({
  stakes,
  isNarrow = false,
  onChange,
}: {
  stakes: string
  /** To fit beside the amount and its buttons, also on a phone */
  isNarrow?: boolean
  onChange: (stakes: string) => void
}) {
  return (
    <div className={isNarrow ? 'max-w-44 min-w-32 flex-1' : 'w-44'}>
      <StakesSelector
        asField
        value={stakes}
        onChange={next => {
          if (!next) return
          saveStakes(next)
          onChange(next)
        }}
      />
    </div>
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
      <AmountField label={label} isUnitFixed={isUnitFixed} withSteps {...amount} />
      <Pills
        label={t('Usual amounts')}
        options={usual.map(n => ({ value: String(n), name: String(n) }))}
        onChange={n => amount.onChange({ maxBet: new Decimal(n) })}
      />
    </>
  )
}

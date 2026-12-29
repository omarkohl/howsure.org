import Decimal from 'decimal.js'
import { useState, type ComponentProps } from 'react'
import NumberInput from '../components/NumberInput'
import OutcomesList from '../components/OutcomesList'
import ProbabilityRows from '../components/ProbabilityRows'
import StakesSelector from '../components/StakesSelector'
import { roundToHundredths } from '../domain/predictions'
import { getStakeName } from '../domain/stakes'
import type { Outcome, Prediction } from '../domain/wager'
import { saveStakes } from '../storage/stakesPreference'
import { fitsQuickForm, type ClaimDraft } from './claims'
import { ME, numbersFor, setFirstOfTwo } from './ownNumbers'
import DayField from './DayField'
import Help from './help/Help'
import { TextArea } from '../ui'
import Pills from '../ui/Pills'
import StepButton from '../ui/StepButton'
import { t, type Text } from '../i18n'
import { daysFromNow } from './days'

interface PercentProps {
  /** For screen readers */
  name: string
  value: Decimal
  onChange: (value: Decimal) => void
}

/** Beside a field for the same number, so Tab leaves it out. */
export function Slider({ name, value, onChange, className }: PercentProps & { className: string }) {
  return (
    <input
      type="range"
      min="0"
      max="100"
      step="1"
      tabIndex={-1}
      value={value.toNumber()}
      onChange={event => onChange(new Decimal(event.target.value))}
      aria-label={name}
      className={`h-11 cursor-pointer ${className}`}
    />
  )
}

export function PercentInput({ name, value, onChange }: PercentProps) {
  return (
    <>
      <NumberInput
        value={value}
        onChange={onChange}
        min={0}
        max={100}
        step={1}
        aria-label={name}
        className="min-h-11 w-20 rounded-md border border-gray-400 bg-white px-2 text-base font-semibold focus:outline-none data-[focus]:border-blue-500 data-[focus]:ring-2 data-[focus]:ring-blue-500"
      />
      %
    </>
  )
}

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
  maxBet,
  stakes,
  isUnitFixed = false,
  withSteps = false,
  onChange,
}: {
  label?: string
  maxBet: Decimal
  stakes: string
  isUnitFixed?: boolean
  /** Buttons that make it a bit more or less */
  withSteps?: boolean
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
          aria-label={label}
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

/** One number for yes or no, in one line. */
export function QuickPercent({
  label,
  name,
  value,
  onChange,
}: PercentProps & {
  /** What one sees, shorter than the name */
  label: string
}) {
  return (
    <div>
      <span aria-hidden="true" className="block text-sm font-medium wrap-anywhere text-gray-900">
        {label}
      </span>
      <div className="mt-1 flex items-center gap-3 text-sm text-gray-900">
        <Slider value={value} onChange={onChange} name={name} className="min-w-0 flex-1" />
        <span className="flex shrink-0 items-center gap-1">
          <PercentInput value={value} onChange={onChange} name={name} />
        </span>
      </div>
    </div>
  )
}

/** The numbers of the user, or of somebody else. With two outcomes one slider is enough. */
export function NumbersField({
  whose = t('Your'),
  outcomes,
  numbers,
  onChange,
}: {
  whose?: string
  outcomes: Outcome[]
  numbers: Prediction[]
  onChange: (numbers: Prediction[]) => void
}) {
  if (outcomes.length > 2) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-4">
        <ProbabilityRows
          participantId={ME}
          whose={whose}
          outcomes={outcomes}
          predictions={numbers}
          onChange={next => onChange(roundToHundredths(next, ME))}
        />
      </div>
    )
  }
  const [first, second] = outcomes
  const name = t('{whose} probability for {label}', { whose, label: first.label })
  const set = (value: Decimal) => onChange(setFirstOfTwo(numbers, value))
  return (
    <div>
      <Slider value={numbers[0].probability} onChange={set} name={name} className="w-full" />
      <div className="flex items-center justify-between gap-6 text-sm text-gray-900">
        <span className="flex min-w-0 items-center gap-2">
          <span className="wrap-anywhere">{first.label}</span>
          <span className="flex shrink-0 items-center gap-1">
            <PercentInput value={numbers[0].probability} onChange={set} name={name} />
          </span>
        </span>
        <span className="min-w-0 text-right wrap-anywhere">
          {second.label} <strong>{numbers[1].probability.toString()}%</strong>
        </span>
      </div>
    </div>
  )
}

/** The fields of a claim that most predictions do not need. */
export function MoreFields({
  draft,
  onChange,
  outcomesFixedBy,
}: {
  draft: Pick<ClaimDraft, 'outcomes' | 'details'> & Partial<Pick<ClaimDraft, 'numbers'>>
  onChange: (change: Partial<ClaimDraft>) => void
  /** Why outcomes can be renamed, but not added or removed */
  outcomesFixedBy?: string
}) {
  const { numbers = [] } = draft
  return (
    <>
      <fieldset>
        <legend className="mb-1 text-sm font-medium text-gray-900">{t('Outcomes')}</legend>
        <OutcomesList
          outcomes={draft.outcomes}
          predictions={numbers}
          onChange={outcomes => onChange({ outcomes, numbers: numbersFor(outcomes, numbers) })}
          defaultLabels={[]}
          fixed={outcomesFixedBy !== undefined}
        />
        {outcomesFixedBy && <p className="mt-2 text-sm text-gray-600">{outcomesFixedBy}</p>}
      </fieldset>
      <TextArea
        label={t('Details')}
        optional
        value={draft.details}
        onChange={details => onChange({ details })}
      />
    </>
  )
}

/** Out of the way for most claims. Once open, it stays so: also while somebody empties a field to write something else. */
export function FoldedFields(props: ComponentProps<typeof MoreFields>) {
  const { outcomes, details } = props.draft
  const isNeeded = !fitsQuickForm({ outcomes, details, note: '' })
  const [isOpen, setIsOpen] = useState(isNeeded)
  if (isNeeded && !isOpen) setIsOpen(true)
  return (
    <details open={isOpen}>
      <summary className="min-h-11 py-2 text-sm font-medium text-blue-700">
        {t('Other outcomes, details')}
      </summary>
      <div className="mt-2 space-y-6">
        <MoreFields {...props} />
      </div>
    </details>
  )
}

/** Without this day, nothing reminds the user of the claim. */
export function ExpectedField({
  draft,
  onChange,
}: {
  draft: ClaimDraft
  onChange: (change: Partial<ClaimDraft>) => void
}) {
  const set = (expectedOn: string) => onChange({ expectedOn })
  return (
    <div className="space-y-2">
      <DayField
        label={t('When do you expect the result?')}
        optional
        hint={t('On this day, you are reminded to say what happened.')}
        help={<Help topic="reminder" />}
        value={draft.expectedOn}
        onChange={set}
      />
      <Pills
        label={t('Usual days')}
        options={[
          { value: daysFromNow(7), name: t('In a week') },
          { value: daysFromNow(30), name: t('In a month') },
          { value: daysFromNow(365), name: t('In a year') },
          { value: '', name: t('No idea') },
        ]}
        onChange={set}
      />
    </div>
  )
}

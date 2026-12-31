import type { ComponentProps } from 'react'
import Fold from '../components/Fold'
import NumbersOf, { PercentInput, Slider, type PercentProps } from '../components/NumbersField'
import OutcomesList from '../components/OutcomesList'
import { roundToHundredths } from '../domain/predictions'
import type { Outcome, Prediction } from '../domain/wager'
import { fitsQuickForm, type ClaimDraft } from './claims'
import { ME, numbersFor } from './ownNumbers'
import DayField from './DayField'
import Help from './help/Help'
import { TextArea } from '../ui'
import Pills from '../ui/Pills'
import FieldError from '../ui/FieldError'
import { t } from '../i18n'
import { daysFromNow } from './days'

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

/** The numbers of the user, or of somebody else, in whole hundredths. */
export const NumbersField = ({
  whose = t('Your'),
  outcomes,
  numbers,
  onChange,
  at = 'numbers',
}: {
  whose?: string
  outcomes: Outcome[]
  numbers: Prediction[]
  onChange: (numbers: Prediction[]) => void
  /** The name under which the form has a problem with them */
  at?: string
}) => (
  <>
    <NumbersOf
      participantId={ME}
      {...{ whose, outcomes }}
      predictions={numbers}
      onChange={next => onChange(roundToHundredths(next, ME))}
    />
    <FieldError at={at} />
  </>
)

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
        <FieldError at="outcomes" />
        {outcomesFixedBy && <p className="mt-2 text-sm text-gray-600">{outcomesFixedBy}</p>}
      </fieldset>
      <TextArea
        at="details"
        label={t('Details')}
        optional
        value={draft.details}
        onChange={details => onChange({ details })}
      />
    </>
  )
}

/** Out of the way for most claims. */
export function FoldedFields(props: ComponentProps<typeof MoreFields>) {
  const { outcomes, details } = props.draft
  return (
    <Fold
      summary={t('Other outcomes, details')}
      isNeeded={!fitsQuickForm({ outcomes, details, note: '' })}
    >
      <MoreFields {...props} />
    </Fold>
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

import type { ReactNode } from 'react'
import { t, type Text } from '../i18n'
import { ErrorText, TextField } from '../ui'
import StepButton from '../ui/StepButton'
import { addDays, today } from './days'
import { useDayInput } from './useDayInput'

/** The large ones only where there is space for them, see `@container` in `TextField`. */
const STEPS: { days: number; text: string; name: Text; isExtra?: boolean }[] = [
  { days: -7, text: '−7', name: '7 days earlier', isExtra: true },
  { days: -1, text: '−1', name: '1 day earlier' },
  { days: 1, text: '+1', name: '1 day later' },
  { days: 7, text: '+7', name: '7 days later', isExtra: true },
]

/** A calendar day as YYYY-MM-DD, or an empty text. The buttons move it, from today if there is none. */
export default function DayField({
  value,
  onChange,
  max,
  withSteps = true,
  ...field
}: {
  label: string
  optional?: boolean
  hint?: string
  help?: ReactNode
  value: string
  onChange: (day: string) => void
  /** The last day that one can choose */
  max?: string
  /** As wide as the form */
  wide?: boolean
  withSteps?: boolean
  /** The name under which the form has a problem with it */
  at?: string
}) {
  const start = value || today()
  const { input, onText, picker, error } = useDayInput({ value, onChange, max })
  const steps = STEPS.map(({ days, text, name, isExtra }) => {
    const day = addDays(start, days)
    return (
      <StepButton
        key={days}
        {...{ text, isExtra }}
        name={t(name)}
        isBlocked={max !== undefined && day > max}
        onClick={() => onChange(day)}
      />
    )
  })
  return (
    <div className="space-y-1">
      <TextField
        {...field}
        {...input}
        onChange={onText}
        after={
          <>
            {picker}
            {withSteps && steps}
          </>
        }
      />
      {error && <ErrorText>{error}</ErrorText>}
    </div>
  )
}

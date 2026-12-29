import type { ReactNode } from 'react'
import { t, type Text } from '../i18n'
import { ErrorText, TextField } from '../ui'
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
}) {
  const start = value || today()
  const { input, onText, picker, error } = useDayInput({ value, onChange, max })
  const steps = STEPS.map(({ days, text, name, isExtra }) => {
    const day = addDays(start, days)
    const isBlocked = max !== undefined && day > max
    return (
      <button
        key={days}
        type="button"
        aria-label={t(name)}
        // Not disabled: that would take the focus away at the last day
        aria-disabled={isBlocked || undefined}
        onClick={isBlocked ? undefined : () => onChange(day)}
        className={`size-11 shrink-0 rounded-xl bg-gray-100 text-sm font-medium text-gray-900 hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-inset aria-disabled:cursor-not-allowed aria-disabled:text-gray-500 ${isExtra ? 'hidden @sm:block' : ''}`}
      >
        {text}
      </button>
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

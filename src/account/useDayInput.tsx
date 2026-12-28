import { CalendarDaysIcon } from '@heroicons/react/24/outline'
import { useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { t } from '../i18n'
import { IconButton } from '../ui'
import { readDay, useDateFormat, writeDay } from './dateFormat'

/**
 * For an input of a day, as YYYY-MM-DD or an empty text. No page can tell the browser how its own field writes a day. So
 * whoever has chosen a format gets a field for text, with a button for the calendar of the browser.
 */
export function useDayInput({
  value,
  onChange,
  max,
}: {
  value: string
  onChange: (day: string) => void
  max?: string
}): {
  input: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & { value: string }
  /** What the input says after a change */
  onText: (text: string) => void
  picker: ReactNode
  /** What was typed is no day */
  error: string
} {
  const format = useDateFormat()
  /** Counts as long as nothing else has changed the day */
  const [typed, setTyped] = useState({ text: '', day: '' })
  const [isLeft, setIsLeft] = useState(true)
  const calendarRef = useRef<HTMLInputElement>(null)
  if (format === 'auto')
    return { input: { type: 'date', max, value }, onText: onChange, picker: null, error: '' }

  const written = value && writeDay(value, format)
  const isTyped = typed.day === value && typed.text !== ''
  const isWrong = isLeft && isTyped && value === ''
  return {
    input: {
      type: 'text',
      autoComplete: 'off',
      placeholder: t(format),
      'aria-invalid': isWrong || undefined,
      value: isTyped && !(isLeft && value) ? typed.text : written,
      onFocus: () => {
        setTyped({ text: isWrong ? typed.text : written, day: value })
        setIsLeft(false)
      },
      onBlur: () => setIsLeft(true),
    },
    onText: text => {
      const day = readDay(text, format) ?? ''
      setTyped({ text, day })
      setIsLeft(false)
      if (day !== value) onChange(day)
    },
    picker: 'showPicker' in HTMLInputElement.prototype && (
      <span className="relative shrink-0">
        <input
          ref={calendarRef}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          max={max}
          value={value}
          onChange={event => onChange(event.target.value)}
          className="pointer-events-none absolute inset-0 size-full opacity-0"
        />
        <IconButton name={t('Open the calendar')} onClick={() => calendarRef.current?.showPicker()}>
          <CalendarDaysIcon aria-hidden="true" className="size-5" />
        </IconButton>
      </span>
    ),
    error: isWrong
      ? t('This is no day. Write it like {example}.', { example: writeDay('2026-12-31', format) })
      : '',
  }
}

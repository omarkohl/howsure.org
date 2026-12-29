import { useState, type FormEvent } from 'react'
import { MAX_OUTCOMES } from '../domain/elicitation/constants'
import { rangeLabels, splitBoundaries, type RangeKind } from '../domain/ranges'
import { t } from '../i18n'
import { Button, ErrorText, TextField } from '../ui'
import Pills from '../ui/Pills'
import Sheet from '../ui/Sheet'

const EXAMPLES = { numbers: '0 5 10', years: '2027 2028 2030', months: '3/2027 6/2027' }

/** Writes the labels of outcomes that are ranges, without gaps and overlaps. */
export default function RangeSheet({
  replacesNumbers,
  onDone,
  onClose,
}: {
  /** Somebody has typed labels or numbers already */
  replacesNumbers: boolean
  onDone: (labels: string[]) => void
  onClose: () => void
}) {
  const [kind, setKind] = useState<RangeKind>('numbers')
  const [text, setText] = useState('')
  const [unit, setUnit] = useState('')
  const [days, setDays] = useState([''])
  const [withNever, setWithNever] = useState(true)
  const [isTried, setIsTried] = useState(false)
  const boundaries = kind === 'days' ? days : splitBoundaries(text)
  const ranges = rangeLabels({ kind, boundaries, unit, withNever })
  const { labels } = ranges
  // At once, as the outcomes are gone then. But not while somebody types the last boundary
  const problem = !ranges.labels && (isTried || !ranges.isUnfinished) && ranges.problem

  const submit = (event: FormEvent) => {
    event.preventDefault()
    event.stopPropagation() // the sheet can be opened from another form
    if (labels) onDone(labels)
    else setIsTried(true)
  }
  const setDay = (index: number, day: string) => {
    const next = days.map((old, i) => (i === index ? day : old))
    // There is always an empty one for the next boundary
    if (next[next.length - 1] && next.length < MAX_OUTCOMES - 1) next.push('')
    setDays(next)
  }

  return (
    <Sheet title={t('Make ranges')} isOpen closeLabel={t('Cancel')} onClose={onClose}>
      <form noValidate onSubmit={submit} className="space-y-4 overflow-y-auto p-1">
        <Pills<RangeKind>
          label={t('What are the ranges about?')}
          options={[
            { value: 'numbers', name: t('Numbers') },
            { value: 'years', name: t('Years') },
            { value: 'months', name: t('Months') },
            { value: 'days', name: t('Days') },
          ]}
          value={kind}
          onChange={next => {
            setKind(next)
            setText('')
            setIsTried(false)
          }}
        />
        {kind === 'days' ? (
          <fieldset className="space-y-2">
            <legend className="text-sm text-gray-600">
              {t('With each of these days, a new range starts.')}
            </legend>
            {days.map((day, i) => (
              <TextField
                key={i}
                type="date"
                label={t('Boundary {n}', { n: i + 1 })}
                value={day}
                onChange={next => setDay(i, next)}
              />
            ))}
          </fieldset>
        ) : (
          <TextField
            key={kind}
            autoFocus
            autoComplete="off"
            label={t('Boundaries')}
            hint={t('With a space between them, such as {example}', { example: EXAMPLES[kind] })}
            value={text}
            onChange={setText}
          />
        )}
        {kind === 'numbers' ? (
          <TextField
            autoComplete="off"
            label={t('Unit of the number')}
            optional
            hint={t('Such as °C or km')}
            value={unit}
            onChange={setUnit}
          />
        ) : (
          <label className="flex min-h-11 items-center gap-3 text-sm text-gray-900">
            <input
              type="checkbox"
              checked={withNever}
              onChange={event => setWithNever(event.target.checked)}
              className="size-5"
            />
            {t('Perhaps it never happens')}
          </label>
        )}
        {problem && <ErrorText>{problem}</ErrorText>}
        {labels && (
          <div className="rounded-xl bg-gray-100 p-3 text-sm text-gray-900">
            <h3 id="ranges" className="font-medium">
              {t('Outcomes')}
            </h3>
            <ul aria-labelledby="ranges" className="mt-1 list-disc pl-5 wrap-anywhere">
              {labels.map(label => (
                <li key={label}>{label}</li>
              ))}
            </ul>
          </div>
        )}
        <p className="text-sm text-gray-600">
          {t(
            'For the score, the order of the ranges does not matter: a near miss counts like a far one.'
          )}
        </p>
        {replacesNumbers && (
          <p className="text-sm text-gray-900">
            {t('This replaces the present outcomes and their numbers.')}
          </p>
        )}
        <Button submit>{t('Use these outcomes')}</Button>
      </form>
    </Sheet>
  )
}

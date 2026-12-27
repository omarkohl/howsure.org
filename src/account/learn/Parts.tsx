import { useState } from 'react'
import { locale, t, type Text } from '../../i18n'

export const Steps = ({ steps }: { steps: { title: Text; text: Text }[] }) => (
  <ol className="list-decimal space-y-2 pl-6">
    {steps.map(({ title, text }) => (
      <li key={title}>
        <strong>{t(title)}</strong> {t(text)}
      </li>
    ))}
  </ol>
)

function Percent({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <label className="block font-medium">
      <span className="flex justify-between gap-4">
        <span>{label}</span>
        <span className="tabular-nums">{value}%</span>
      </span>
      <input
        type="range"
        min="0"
        max="100"
        step="5"
        value={value}
        onChange={event => onChange(Number(event.target.value))}
        className="h-11 w-full cursor-pointer"
      />
    </label>
  )
}

export function TenThings() {
  const [percent, setPercent] = useState(70)
  const hits = Math.round(percent / 10)
  return (
    <>
      <Percent label={t('You say')} value={percent} onChange={setPercent} />
      <div aria-hidden="true" className="flex gap-1.5">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className={`aspect-square max-w-8 flex-1 rounded-full border-3 border-blue-600 ${i < hits ? 'bg-blue-600' : ''}`}
          />
        ))}
      </div>
      <p role="status">
        {t('Of 10 things that you call this likely, about {n} should happen.', { n: hits })}
      </p>
    </>
  )
}

const STAKE = 10
const euros = (amount: number) =>
  amount.toLocaleString(locale(), { style: 'currency', currency: 'EUR' })

/** The Brier score, for yes or no: a number that is not the own belief costs the square of the difference. */
export function Exaggeration() {
  const [belief, setBelief] = useState(70)
  const [said, setSaid] = useState(90)
  const cost = STAKE * ((belief - said) / 100) ** 2
  return (
    <>
      <Percent label={t('You believe')} value={belief} onChange={setBelief} />
      <Percent label={t('You say')} value={said} onChange={setSaid} />
      <p role="status" className="font-medium">
        {belief === said
          ? t('You say what you believe. No other number gives you more on average.')
          : t('With {stake} at stake, this costs you {cost} on average.', {
              stake: euros(STAKE),
              cost: euros(cost),
            })}
      </p>
    </>
  )
}

import { useState } from 'react'
import { t } from '../../i18n'
import type { Outcome, Prediction } from '../../domain/wager'
import { NumbersField } from '../fields'
import { focusOnMount } from '../focusOnMount'
import { numbersFor } from '../ownNumbers'
import { Button, ErrorText, FormButtons, Page } from '../../ui'
import Face from '../../ui/Face'
import type { Friend } from './people'

/** One guest after the other says a number, on this device. Nobody sees the numbers of the others. */
export default function PassDevice({
  text,
  outcomes,
  guests,
  busy,
  error,
  onDone,
  onCancel,
}: {
  text: string
  outcomes: Outcome[]
  guests: Friend[]
  busy: boolean
  error: string | null
  onDone: (numbers: Record<string, Prediction[]>) => void
  onCancel: () => void
}) {
  const [said, setSaid] = useState<Record<string, Prediction[]>>({})
  const [index, setIndex] = useState(0)
  const guest = guests[index]
  const isLast = index === guests.length - 1
  const numbers = numbersFor(outcomes, said[guest.key] ?? [])
  const next = () => {
    const all = { ...said, [guest.key]: numbers }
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
          numbers={numbers}
          onChange={numbers => setSaid({ ...said, [guest.key]: numbers })}
        />
        {error && <ErrorText>{error}</ErrorText>}
        <FormButtons>
          <Button submit look="primary">
            {busy ? t('Saving…') : isLast ? t('Show all numbers') : t('Next person')}
          </Button>
          <Button look="quiet" onClick={onCancel}>
            {t('Back')}
          </Button>
        </FormButtons>
      </form>
    </Page>
  )
}

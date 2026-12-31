import { useId } from 'react'
import { t } from '../i18n'
import { TextField } from '../ui'
import { PLAIN_FIELD } from '../ui/looks'
import { findGuest, freeName, type GuestChoice, type KnownGuest } from './guestChoice'

/** Which guest somebody in a wager of the calculator is: the user can know several people with the same name. */
export default function GuestChoiceFields({
  name,
  choice,
  known,
  taken,
  onChange,
}: {
  /** In the calculator */
  name: string
  choice: GuestChoice
  known: KnownGuest[]
  /** The names of the others in the wager */
  taken: string[]
  onChange: (choice: GuestChoice) => void
}) {
  const id = useId()
  const guest = choice.isNew ? undefined : findGuest(known, choice.name)
  return (
    <div role="group" aria-label={name} className="space-y-2">
      <div>
        <label htmlFor={id} className="block text-sm font-medium wrap-anywhere text-gray-900">
          {t('Who is {name}?', { name })}
        </label>
        <select
          id={id}
          aria-describedby={guest && `${id}-last`}
          // A name is never empty, so that is free for the new guest
          value={guest?.name ?? ''}
          onChange={({ target: { value } }) =>
            onChange(
              value
                ? { isNew: false, name: value }
                : { isNew: true, name: freeName(name, [...known.map(g => g.name), ...taken]) }
            )
          }
          className={`${PLAIN_FIELD} mt-1 w-full max-w-sm text-gray-900`}
        >
          <option value="">{t('A new guest')}</option>
          <optgroup label={t('Your guests')}>
            {known.map(g => (
              <option key={g.name} value={g.name}>
                {g.name}
              </option>
            ))}
          </optgroup>
        </select>
        {guest && (
          <p id={`${id}-last`} className="mt-1 text-sm wrap-anywhere text-gray-700">
            {t('Your last wager with them: {text}', { text: guest.lastWager })}
          </p>
        )}
      </div>
      {choice.isNew && (
        <TextField
          label={t('Name of the new guest')}
          autoComplete="off"
          value={choice.name}
          onChange={name => onChange({ isNew: true, name })}
        />
      )}
    </div>
  )
}

import { t } from '../i18n'
import { TextField } from '../ui'
import Select from '../ui/Select'
import {
  findGuest,
  freeName,
  problemsOfNewGuests,
  type GuestChoice,
  type KnownGuest,
} from './guestChoice'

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
  const guest = choice.isNew ? undefined : findGuest(known, choice.name)
  // The form lists it at its end too. Nobody here is the user, so no place is skipped
  const [problem] = problemsOfNewGuests([choice], -1, known)
  return (
    <div role="group" aria-label={name} className="space-y-2">
      <div>
        <Select
          label={t('Who is {name}?', { name })}
          labelClass="block text-sm font-medium wrap-anywhere text-gray-900"
          buttonClass="mt-1 w-full max-w-sm"
          hint={guest && t('Your last wager with them: {text}', { text: guest.lastWager })}
          // A name is never empty, so that is free for the new guest
          value={guest?.name ?? ''}
          options={[
            { value: '', label: t('A new guest') },
            ...known.map(g => ({ value: g.name, label: g.name, group: t('Your guests') })),
          ]}
          onChange={value =>
            onChange(
              value
                ? { isNew: false, name: value }
                : { isNew: true, name: freeName(name, [...known.map(g => g.name), ...taken]) }
            )
          }
        />
      </div>
      {choice.isNew && (
        <TextField
          label={t('Name of the new guest')}
          autoComplete="off"
          value={choice.name}
          onChange={name => onChange({ isNew: true, name })}
        />
      )}
      {problem && <p className="text-sm text-red-700">{problem}</p>}
    </div>
  )
}

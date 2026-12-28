import { t } from '../i18n'
import { fullName } from './claims'
import { Button } from '../ui'
import { useLoad } from './useLoad'

/** As many as fit under the field */
const MOST = 6

/** Offers the people of earlier wagers whose name begins like what is typed. Whoever has none sees nothing. */
export default function EarlierPeople({
  typed,
  taken,
  onPick,
}: {
  typed: string
  /** The usernames that are in the form already */
  taken: string[]
  onPick: (username: string) => void
}) {
  const { data } = useLoad('/people', undefined)
  const start = typed.trim().toLowerCase()
  const found = (data?.people ?? [])
    .filter(({ name, username }) =>
      [name, username].some(text => text?.toLowerCase().startsWith(start))
    )
    .filter(({ username }) => username && username !== start && !taken.includes(username))
    .slice(0, MOST)
  if (found.length === 0) return null
  return (
    <div role="group" aria-label={t('People of earlier wagers')} className="flex flex-wrap gap-2">
      {found.map(person => (
        <Button key={person.username} onClick={() => onPick(person.username!)}>
          {fullName(person)}
        </Button>
      ))}
    </div>
  )
}

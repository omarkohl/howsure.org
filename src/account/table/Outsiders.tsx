import { t } from '../../i18n'
import Face from '../../ui/Face'
import { isGuest, type Friend } from './people'

/** Whom the user has chosen at the table of a group without being a member. They do not sit with the others. */
export default function Outsiders({
  people,
  onRemove,
}: {
  people: Friend[]
  onRemove: (friend: Friend) => void
}) {
  if (people.length === 0) return null
  return (
    <section
      aria-label={t('Not in this group')}
      className="mx-auto mt-2 w-full max-w-md rounded-2xl bg-white/60 px-4 py-2"
    >
      <p className="text-sm text-gray-900">{t('Not in this group, only chosen for now')}</p>
      <ul className="flex flex-wrap gap-x-4">
        {people.map(friend => (
          <li key={friend.key}>
            <button
              type="button"
              aria-pressed
              onClick={() => onRemove(friend)}
              className="flex min-h-11 items-center gap-2 rounded-xl font-semibold text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Face person={friend} isGuest={isGuest(friend)} />
              {friend.name}
              <span aria-hidden="true">×</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

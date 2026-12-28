import { listOf, t } from '../i18n'
import type { NewGuest } from './linkMails'
import GuestLink from './table/GuestLink'

/** After a wager with guests is saved. Often nobody needs this, so it is an offer and no step. */
export default function NewGuestLinks({ guests }: { guests: NewGuest[] }) {
  return (
    <section
      aria-labelledby="new-guests"
      className="mt-4 rounded-2xl border border-gray-200 bg-white p-4"
    >
      <h2 id="new-guests" className="font-semibold wrap-anywhere text-gray-900">
        {t('{names} can join later', { names: listOf(guests.map(g => g.name)) })}
      </h2>
      <p className="mt-1 text-sm text-gray-700">
        {t(
          'Only if you both want: with this link, they see all your wagers together in an account of their own, new or old. It is for one person and works once, for 7 days.'
        )}
      </p>
      {guests.map(({ name, email, problem }) => (
        <div key={name} className="mt-3">
          {guests.length > 1 && (
            <h3 className="text-sm font-medium wrap-anywhere text-gray-900">{name}</h3>
          )}
          {email && (
            <p className="text-sm wrap-anywhere text-gray-900">
              {problem
                ? t('No mail to {email}: {problem}', { email, problem })
                : t('The link for {name} is on its way to {email}.', { name, email })}
            </p>
          )}
          <GuestLink name={name} isNew />
        </div>
      ))}
    </section>
  )
}

import type { ReactNode } from 'react'
import { t } from '../i18n'
import Trans from '../i18n/Trans'
import Link from '../Link'
import { fromHere } from './returnAddress'

/** For somebody without an account who has got a link. `children` say what the login is good for. */
export default function LogInFirst({ isNew, children }: { isNew: boolean; children: ReactNode }) {
  return (
    <>
      <p>
        {children}{' '}
        <Trans
          text="An account needs only an email address and costs nothing: see {link}."
          link={<Link to="privacy">{t('what is stored, and who can read it')}</Link>}
        />
      </p>
      <p>
        <Link
          to="login"
          state={fromHere}
          className="inline-block rounded-full bg-blue-600 px-5 py-3 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          {isNew ? t('Choose a username') : t('Log in or create an account')}
        </Link>
      </p>
    </>
  )
}

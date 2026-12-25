import type { ReactNode } from 'react'
import Link from '../Link'
import { fromHere } from './returnAddress'

/** For somebody without an account who has got a link. `children` say what the login is good for. */
export default function LogInFirst({ isNew, children }: { isNew: boolean; children: ReactNode }) {
  return (
    <>
      <p>
        {children} An account needs only an email address and costs nothing: see{' '}
        <Link to="privacy">what is stored, and who can read it</Link>.
      </p>
      <p>
        <Link
          to="login"
          state={fromHere}
          className="inline-block rounded-md bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
        >
          {isNew ? 'Choose a username' : 'Log in or create an account'}
        </Link>
      </p>
    </>
  )
}

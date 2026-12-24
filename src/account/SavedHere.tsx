import Link from '../Link'
import { useWaiting } from './useWaiting'

/** What was saved last with a short form */
export interface Last {
  key: string
  text: string
  /** Undefined if it had to wait for a connection */
  id?: string
  count: number
}

/** Below a short form, which is empty again. */
export default function SavedHere({
  saved,
  canBet = false,
}: {
  saved: Last | null
  canBet?: boolean
}) {
  const waits = useWaiting().some(({ key }) => key === saved?.key)
  return (
    <p role="status" className="mt-2 text-sm wrap-anywhere text-gray-900">
      {saved &&
        `“${saved.text}” is saved${waits ? ' on this device. It is sent when there is a connection.' : '. Only you see it.'} `}
      {saved?.id && (
        <Link to="claims" suffix={`/${saved.id}`}>
          Open it
        </Link>
      )}
      {saved?.id && canBet && (
        <>
          {' or '}
          <Link to="claims" suffix={`/${saved.id}#bet`}>
            bet on it
          </Link>
        </>
      )}
    </p>
  )
}

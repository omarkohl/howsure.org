import Link from '../Link'
import { formatDay, formatTime, fullName, resultInWords } from './claims'
import type { Group } from './groups'
import { listed } from './roundActions'

/** What the members of a group show each other. The numbers are on the page of each claim. */
export default function SharedClaims({ group: { shared, withdrawn } }: { group: Group }) {
  return (
    <>
      {shared.length === 0 ? (
        <p className="text-gray-900">
          Nothing is shared at the moment. To share something, open a prediction of yours and choose
          “Share with a group” under “Details”.
        </p>
      ) : (
        <ul aria-label="Shared predictions" className="space-y-3">
          {shared.map(({ id, text, logs, outcomes, result, expectedOn, sharedAt }) => (
            <li key={id}>
              <Link
                to="claims"
                suffix={`/${id}`}
                className="block rounded-lg border border-gray-200 bg-white p-3 wrap-anywhere hover:border-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <span className="line-clamp-3 font-medium text-gray-900">{text}</span>
                <span className="mt-1 block text-sm text-gray-700">
                  {listed(logs.map(p => (p.kind === 'you' ? 'You' : fullName(p))))}, since{' '}
                  {formatTime(sharedAt)}
                </span>
                {result ? (
                  <span className="mt-1 block text-sm font-medium text-gray-900">
                    Result: {resultInWords(outcomes, result)}
                  </span>
                ) : (
                  expectedOn && (
                    <span className="mt-1 block text-sm text-gray-600">
                      Result expected on {formatDay(expectedOn)}
                    </span>
                  )
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {withdrawn.length > 0 && (
        <ul aria-label="Withdrawn predictions" className="space-y-2 text-sm text-gray-700">
          {withdrawn.map((line, i) => (
            <li key={i} className="wrap-anywhere">
              {fullName(line)} withdrew a prediction on {formatTime(line.withdrawnAt)}. It was
              shared since {formatTime(line.sharedAt)}.
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

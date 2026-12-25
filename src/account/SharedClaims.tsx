import Link from '../Link'
import { formatDay, formatTime, fullName, resultInWords } from './claims'
import type { Group } from './groups'
import KindBadge from './KindBadge'
import ProposalBadge from './ProposalBadge'
import { listed } from './roundActions'

type Party = NonNullable<Group['shared'][number]['wager']>['people'][number]

const nameOf = (person: Party) => (person.kind === 'you' ? 'You' : fullName(person))

/** What the members of a group show each other. The numbers are on the page of each claim. */
export default function SharedClaims({ group: { shared, withdrawn } }: { group: Group }) {
  return (
    <>
      {shared.length === 0 ? (
        <p className="text-gray-900">
          Nothing is shared at the moment. To share something, open a prediction or wager of yours
          and look under “Details”. For a new wager, you can also choose its groups in the form.
        </p>
      ) : (
        <ul aria-label="Shared predictions and wagers" className="space-y-3">
          {shared.map(({ id, text, logs, wager, outcomes, result, expectedOn, sharedAt }) => (
            <li key={id}>
              <Link
                to="claims"
                suffix={`/${id}`}
                className="block rounded-lg border border-gray-200 bg-white p-3 wrap-anywhere hover:border-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="line-clamp-3 min-w-0 font-medium text-gray-900">{text}</span>
                  <span className="shrink-0">
                    <KindBadge isWager={wager !== null} />
                  </span>
                </span>
                <span className="mt-1 block text-sm text-gray-700">
                  {listed((wager?.people ?? logs).map(nameOf))}, since {formatTime(sharedAt)}
                </span>
                {wager && logs.length > 0 && (
                  <span className="mt-1 block text-sm text-gray-700">
                    With all numbers of{' '}
                    {listed(logs.map(p => (p.kind === 'you' ? 'you' : nameOf(p))))}
                  </span>
                )}
                {wager?.waiting && (
                  <span className="mt-1 block text-sm font-medium text-gray-900">
                    A round waits for answers
                  </span>
                )}
                {wager?.disputed && (
                  <span className="mt-1 block">
                    <ProposalBadge state="disputed" />
                  </span>
                )}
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

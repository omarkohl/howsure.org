import { listOf, t } from '../i18n'
import Link from '../Link'
import { formatDay, formatTime, fullName, resultInWords } from './claims'
import type { Group } from './groups'
import { ROW } from './looks'
import { account, guest } from './table/people'
import { hashOfQuery } from './useQuery'
import { Faces } from '../ui/Face'
import KindBadge from './KindBadge'
import ProposalBadge from './ProposalBadge'
import WithoutYou from './WithoutYou'

type Party = NonNullable<Group['shared'][number]['wager']>['people'][number]

const nameOf = (person: Party) => (person.kind === 'you' ? t('You') : fullName(person))

/** For the picture beside the text. The user is null. */
const faceOf = (person: Party) =>
  person.kind === 'you'
    ? null
    : person.username
      ? account(person.username, person.name)
      : guest(fullName(person))

/** What the members of a group show each other. The numbers are on the page of each claim. */
export default function SharedClaims({ group: { name, shared, withdrawn } }: { group: Group }) {
  // What is still open comes first
  const claims = [...shared.filter(c => !c.result), ...shared.filter(c => c.result)]
  return (
    <>
      {shared.length === 0 ? (
        <p className="text-gray-900">
          {t(
            'Nothing is shared at the moment. To share something, open a prediction or wager of yours and look under “Details”. For a new wager, you can also choose its groups in the form.'
          )}
        </p>
      ) : (
        <ul aria-label={t('Shared predictions and wagers')} className="-mx-3 space-y-1">
          {claims.map(claim => (
            <li key={claim.id}>
              <SharedRow claim={claim} />
            </li>
          ))}
        </ul>
      )}
      {shared.length > 0 && (
        <p>
          <Link to="claims" suffix={hashOfQuery(`group:"${name.replace(/"/g, '')}"`)}>
            {t('Search and filter in the table')}
          </Link>
        </p>
      )}
      {withdrawn.length > 0 && (
        <ul aria-label={t('Withdrawn predictions')} className="space-y-2 text-sm text-gray-700">
          {withdrawn.map((line, i) => (
            <li key={i} className="wrap-anywhere">
              {t('{name} withdrew a prediction on {time}. It was shared since {start}.', {
                name: fullName(line),
                time: formatTime(line.withdrawnAt),
                start: formatTime(line.sharedAt),
              })}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/** One of them, as a link to its page */
export function SharedRow({
  claim: { id, text, logs, wager, outcomes, result, expectedOn, sharedAt },
  isMixed = false,
}: {
  claim: Group['shared'][number]
  /** Beside wagers of the user */
  isMixed?: boolean
}) {
  return (
    <Link to="claims" suffix={`/${id}`} className={`${ROW} hover:bg-gray-50`}>
      <Faces people={(wager?.people ?? logs).map(faceOf)} />
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-3">
          <span className="line-clamp-3 min-w-0 font-medium text-gray-900">{text}</span>
          {!wager && (
            <span className="shrink-0">
              <KindBadge isWager={false} />
            </span>
          )}
          {isMixed && <WithoutYou />}
        </span>
        <span className="mt-1 block text-sm text-gray-700">
          {t('{names}, since {time}', {
            names: listOf((wager?.people ?? logs).map(nameOf)),
            time: formatTime(sharedAt),
          })}
        </span>
        {wager && logs.length > 0 && (
          <span className="mt-1 block text-sm text-gray-700">
            {t('With all numbers of {names}', {
              names: listOf(logs.map(p => (p.kind === 'you' ? t('you') : nameOf(p)))),
            })}
          </span>
        )}
        {wager?.waiting && (
          <span className="mt-1 block text-sm font-medium text-gray-900">
            {t('It waits for answers')}
          </span>
        )}
        {wager?.disputed && (
          <span className="mt-1 block">
            <ProposalBadge state="disputed" />
          </span>
        )}
        {result ? (
          <span className="mt-1 block text-sm font-medium text-gray-900">
            {t('Result: {result}', { result: resultInWords(outcomes, result) })}
          </span>
        ) : (
          expectedOn && (
            <span className="mt-1 block text-sm text-gray-600">
              {t('Result expected on {day}', { day: formatDay(expectedOn) })}
            </span>
          )
        )}
      </span>
    </Link>
  )
}

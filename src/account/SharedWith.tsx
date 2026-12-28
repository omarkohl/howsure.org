import { t } from '../i18n'
import { useId, useState, type ReactNode } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Link from '../Link'
import { formatTime, hasOthers, isWager, type Claim } from './claims'
import { proposalOf, whatIsAsked } from './proposals'
import type { Part } from './ShareForm'
import { canShare, whoHasToAgree } from './sharing'
import { Button } from '../ui'

export type SharedGroup = Claim['groups'][number]

interface Props {
  claim: Claim
  isCopy: boolean
  /** Opens the form */
  onShare: (part: Part) => void
  /** For a wager with others, it only asks them. */
  onStop: (part: Part, group: SharedGroup) => void
}

const stays = () =>
  t(
    'What somebody has opened can stay on their device until they use this app there again with a connection.'
  )

/** The groups that see the wager, and those that see the log of the user, for the page of the claim */
export default function SharedWith(props: Props) {
  return (
    <>
      {isWager(props.claim) && <OfWager {...props} />}
      <OfLog {...props} />
    </>
  )
}

function OfWager({ claim, isCopy, onShare, onStop }: Props) {
  const { groups, may } = claim
  const asks = hasOthers(claim)
  const asked = whatIsAsked(claim)
  const why = asked
    ? t('First all have to decide {asked}: see above. After that, you can propose another group.', {
        asked,
      })
    : proposalOf(claim)
      ? t('While a result is proposed, nobody can change who sees the wager.')
      : ''
  return (
    <Groups
      title={t('Groups that see this wager')}
      none={t('None. Only those who take part see it.')}
      groups={groups}
      stop={
        !isCopy && may.proposeShare
          ? {
              label: t('Do not show it any more'),
              name: g => t('Do not show it to {g} any more', { g }),
            }
          : null
      }
      question={({ name }) => ({
        title: t('Do not show this wager to {name} any more?', { name }),
        message: asks
          ? t(
              'This is a proposal: {whoHasToAgree} If all agree, {name} does not see the wager any more, nor the numbers that people in it share with {name} themselves. For each of these people, it sees that they have withdrawn a prediction. {stays}',
              { whoHasToAgree: whoHasToAgree(claim), name, stays: stays() }
            )
          : t('{name} does not see it any more. {stays}', { name, stays: stays() }),
        confirmLabel: asks ? t('Propose') : t('Do not show it'),
      })}
      onStop={group => onStop('wager', group)}
    >
      {may.proposeShare ? (
        <Button onClick={() => onShare('wager')}>{t('Show the wager to a group')}</Button>
      ) : (
        asks && !isCopy && why && <p className="text-gray-700">{why}</p>
      )}
    </Groups>
  )
}

function OfLog({ claim, isCopy, onShare, onStop }: Props) {
  if (claim.logMovedTo !== null) return null // that is up to the copy
  const { groups, logGroups, may } = claim
  const wager = isWager(claim)
  return (
    <Groups
      title={wager ? t('Groups that see all my numbers') : t('Shared with')}
      none={
        wager
          ? t('None. Your numbers outside of the wagers are only for you.')
          : t('No group sees this.')
      }
      groups={logGroups}
      stop={
        isCopy ? null : { label: t('Stop sharing'), name: g => t('Stop sharing with {g}', { g }) }
      }
      question={({ id, name }) => {
        const mayReturn = may.shareLogAnywhere || groups.some(g => g.id === id && g.member)
        return {
          title: t('Stop sharing with {name}?', { name }),
          message: [
            groups.some(g => g.id === id)
              ? t(
                  'The group does not see your numbers and notes any more, except for those of the wagers.'
                )
              : t('The group does not see your numbers and notes any more.'),
            stays(),
            t('The group sees that you have withdrawn a prediction, and when, but not which one.'),
            !mayReturn &&
              t(
                'Others take part in this wager, so you cannot share it with {name} again, unless all show the wager to it.',
                { name }
              ),
          ]
            .filter(Boolean)
            .join(' '),
          confirmLabel: t('Stop sharing'),
        }
      }}
      onStop={group => onStop('log', group)}
    >
      {canShare(claim) ? (
        <Button onClick={() => onShare('log')}>
          {wager ? t('Share my numbers with a group') : t('Share with a group')}
        </Button>
      ) : (
        may.shareLog && (
          <p className="text-gray-700">
            {t(
              'Others take part in this wager, so you can only share all your numbers with a group that sees the wager.'
            )}{' '}
            {may.copy && t('For another group, make your own copy, and share that.')}
          </p>
        )
      )}
    </Groups>
  )
}

function Groups({
  title,
  none,
  groups,
  stop,
  question,
  onStop,
  children,
}: {
  title: string
  none: string
  groups: SharedGroup[]
  /** Null if the user cannot do it now */
  stop: { label: string; name: (group: string) => string } | null
  question: (group: SharedGroup) => { title: string; message: string; confirmLabel: string }
  onStop: (group: SharedGroup) => void
  children: ReactNode
}) {
  const titleId = useId()
  const [asked, setAsked] = useState<SharedGroup | null>(null)
  // Its text stays while it fades out
  const [last, setLast] = useState(asked)
  if (asked && asked !== last) setLast(asked)
  return (
    <section aria-labelledby={titleId} className="space-y-3 text-sm text-gray-900">
      <h2 id={titleId} className="font-semibold">
        {title}
      </h2>
      {groups.length === 0 ? (
        <p>{none}</p>
      ) : (
        <ul aria-labelledby={titleId} className="space-y-1">
          {groups.map(group => (
            <li key={group.id} className="flex flex-wrap items-center gap-x-4">
              <span className="min-w-0 wrap-anywhere">
                {group.member ? (
                  <Link to="groups" suffix={`/${group.id}`}>
                    {group.name}
                  </Link>
                ) : (
                  group.name
                )}{' '}
                <span className="text-gray-600">
                  {t('since {time}', { time: formatTime(group.sharedAt) })}
                </span>
              </span>
              {stop && (
                <Button look="quiet" name={stop.name(group.name)} onClick={() => setAsked(group)}>
                  {stop.label}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {children}
      <ConfirmDialog
        isOpen={asked !== null}
        onClose={() => setAsked(null)}
        onConfirm={() => asked && onStop(asked)}
        {...(last ? question(last) : { title: '', message: '' })}
      />
    </section>
  )
}

import { useRef, useState } from 'react'
import { ClockIcon } from '@heroicons/react/16/solid'
import { t } from '../i18n'
import Link from '../Link'
import { ApiError } from './api'
import { amountInWords } from './bets'
import { CARD } from './looks'
import { CopyNote } from './notes'
import {
  groupsOf,
  groupsOfOthers,
  mark,
  markName,
  paysInWords,
  transferInWords,
  type Group,
} from './payments'
import { preload } from './preload'
import { Button, ErrorText, Page } from '../ui'
import { useLoad } from './useLoad'
import { useRequest } from './useRequest'
import { useWhenVisible } from './useWhenVisible'

/** Of several payments, the error is only about this one: the others can be saved. */
const about = ({ text }: Group['payments'][number], error: unknown) =>
  error instanceof ApiError ? new ApiError(error.code, `“${text}”: ${error.message}`) : error

const isGone = (error: unknown) =>
  error instanceof ApiError && ['payment_over', 'not_found'].includes(error.code)

/** What was marked, and what of it can be taken back */
interface Marked {
  text: string
  payments: Group['payments']
}

/** Without an answer, nobody knows about the payment after those that are done. To take it back is safe in any case. */
function afterError(
  before: Marked | null,
  all: Group['payments'],
  done: number,
  isReceived: boolean,
  error: unknown
): Marked | null {
  const isUnknown = error instanceof ApiError && error.code === 'offline'
  const payments = isReceived
    ? all.slice(0, done + (isUnknown ? 1 : 0))
    : all.slice(done + (isGone(error) ? 1 : 0))
  if (payments.length === 0) return null
  if (isUnknown && all.length === 1)
    return {
      text: isReceived
        ? t('It may be marked as received.')
        : t('It may still be marked as received.'),
      payments,
    }
  if (isUnknown && isReceived && done === 0)
    return {
      text: t('1 of {length} payments may be marked as received.', { length: all.length }),
      payments,
    }
  if (!isReceived && !isUnknown && payments.length === all.length) return before
  const values = { done: isReceived ? done : payments.length, all: all.length }
  return { text: countInWords(isReceived, isUnknown, values), payments }
}

function countInWords(isReceived: boolean, isUnknown: boolean, values: Record<string, number>) {
  if (isReceived)
    return isUnknown
      ? t('Marked: at least {done} of {all} payments.', values)
      : t('Marked: {done} of {all} payments.', values)
  return isUnknown
    ? t('Still marked: at most {done} of {all} payments.', values)
    : t('Still marked: {done} of {all} payments.', values)
}

/** Who still has to pay whom, over all wagers of the user. */
export default function PaymentsPage() {
  const loaded = useLoad('/payments', undefined)
  const { data, error, retry } = loaded
  useWhenVisible(retry)
  const { error: failure, run, forgetSilence } = useRequest()
  const [marked, setMarked] = useState<Marked | null>(null)
  const [before, setBefore] = useState(data)
  if (before !== data) {
    setBefore(data)
    if (loaded.copiedAt === null) forgetSilence()
  }
  const messageRef = useRef<HTMLDivElement>(null)

  const change = (payments: Group['payments'], isReceived: boolean, text: string) =>
    run(async () => {
      const done: Group['payments'] = []
      try {
        for (const p of payments) {
          await mark(p.claim, p.id, isReceived).catch(error => {
            throw payments.length > 1 ? about(p, error) : error
          })
          done.push(p)
        }
        setMarked({ text, payments: isReceived ? done : [] })
      } catch (error) {
        setMarked(before => afterError(before, payments, done.length, isReceived, error))
        throw error
      } finally {
        messageRef.current?.focus() // the button is gone, or will be with the new list
        // Also after an error: some can be marked, or somebody has corrected a result
        retry()
        void preload()
      }
    })
  const groups = groupsOf(data?.payments ?? [])
  const owed = groups.filter(g => !g.toGet)
  const between = groupsOfOthers(data?.forOthers ?? [])
  const hasGuest = data?.payments.some(p => !p.toGet && p.kind === 'guest')
  const canMark = loaded.copiedAt === null
  return (
    <Page title={t('Open payments')} wide>
      <p className="mt-1 text-sm text-gray-700">
        {t('What wagers with a result have left to pay. You pay each other outside of this site.')}
      </p>
      <CopyNote {...loaded}>{t('You need a connection to mark a payment.')}</CopyNote>
      <div ref={messageRef} tabIndex={-1} className="focus:outline-none">
        <div role="status">
          {marked && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm wrap-anywhere text-gray-900">
              <p>{marked.text}</p>
              {marked.payments.length > 0 && (
                <Button
                  look="quiet"
                  onClick={() =>
                    void change(
                      marked.payments,
                      false,
                      t('Undone: not marked as received any more.')
                    )
                  }
                >
                  {t('Undo')}
                </Button>
              )}
            </div>
          )}
        </div>
        {failure && (
          <div className="mt-4 wrap-anywhere">
            <ErrorText>{failure}</ErrorText>
          </div>
        )}
      </div>
      {error ? (
        <div className="mt-6 space-y-3">
          <ErrorText>{error}</ErrorText>
          <Button onClick={retry}>{t('Try again')}</Button>
        </div>
      ) : !data ? (
        <p className="mt-6 text-gray-600">{t('Loading…')}</p>
      ) : groups.length + between.length === 0 ? (
        <p className="mt-6 text-gray-700">
          {t('No payment is open. After the result of a wager, you see here who pays whom.')}
        </p>
      ) : (
        <div className="mt-8 grid items-start gap-x-12 gap-y-10 lg:grid-cols-2">
          <Side
            title={t('You owe')}
            hint={
              hasGuest
                ? t(
                    'Have you paid? Then you are done: whoever gets it confirms it here. For somebody without an account, whoever has made the wager does it.'
                  )
                : t('Have you paid? Then you are done: whoever gets it confirms it here.')
            }
            groups={owed}
            onMark={canMark ? change : null}
          />
          <Side
            title={t('You get')}
            hint={t('Mark what you have received. The others see that they have paid.')}
            groups={groups.filter(g => g.toGet)}
            onMark={canMark ? change : null}
          />
          <Side
            title={t('Between others')}
            hint={t(
              'Whoever gets these has no account. You have made the wager, so you mark what has arrived.'
            )}
            groups={between}
            onMark={canMark ? change : null}
          />
        </div>
      )}
    </Page>
  )
}

type OnMark = ((payments: Group['payments'], isReceived: boolean, text: string) => void) | null

function Side({
  title,
  hint,
  groups,
  onMark,
}: {
  title: string
  hint: string
  groups: Group[]
  onMark: OnMark
}) {
  if (groups.length === 0) return null
  return (
    <section aria-label={title} className="min-w-0 space-y-3">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <p className="text-sm text-gray-600">{hint}</p>
      <ul className="space-y-3">
        {groups.map(group => (
          <li key={group.key} className={CARD}>
            <PersonAndUnit group={group} onMark={onMark} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function PersonAndUnit({ group, onMark }: { group: Group; onMark: OnMark }) {
  const { payments, total } = group
  const markable = payments.filter(p => p.mayMark)
  return (
    <>
      <h3 className="flex flex-wrap items-baseline justify-between gap-x-4 text-gray-900">
        <span className="min-w-0 wrap-anywhere">{group.name}</span>
        <strong>{total}</strong>
      </h3>
      <ul className="mt-1 divide-y divide-gray-200">
        {payments.map(p => {
          const { from, to } = p
          const amount = amountInWords(p.amount, p.stakes)
          return (
            <li
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-x-4 py-1 text-sm"
            >
              <Link
                to="claims"
                suffix={`/${p.claim}`}
                className="min-w-0 flex-1 basis-40 py-3 wrap-anywhere text-blue-700 underline"
              >
                {p.text}
              </Link>
              {payments.length > 1 && <span className="text-gray-700">{amount}</span>}
              {from.isYou && !p.mayMark && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-1 text-xs font-medium text-amber-900">
                  <ClockIcon aria-hidden="true" className="size-3.5 shrink-0" />
                  {t('{name} has not confirmed it yet', { name: to.name })}
                </span>
              )}
              {p.mayMark && onMark && (
                <Button
                  name={`${markName(from)}: ${transferInWords(amount, from, to)}, ${p.text}`}
                  onClick={() =>
                    onMark(
                      [p],
                      true,
                      t('Marked: {paysInWords} {amount}.', {
                        paysInWords: paysInWords(from, to, true),
                        amount,
                      })
                    )
                  }
                >
                  {markName(from)}
                </Button>
              )}
            </li>
          )
        })}
      </ul>
      {markable.length > 1 && markable.length === payments.length && onMark && (
        <Button
          name={t('All {value}: {transferInWords}', {
            value: markName(group.from).toLowerCase(),
            transferInWords: transferInWords(total, group.from, group.to),
          })}
          onClick={() =>
            onMark(
              payments,
              true,
              t('Marked: {paysInWords} {total}.', {
                paysInWords: paysInWords(group.from, group.to, true),
                total,
              })
            )
          }
        >
          {t('All {value}', { value: markName(group.from).toLowerCase() })}
        </Button>
      )}
    </>
  )
}

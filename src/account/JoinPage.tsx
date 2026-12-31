import { FormProblem } from '../ui/problem'
import Trans from '../i18n/Trans'
import Decimal from 'decimal.js'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import type { Outcome, Prediction } from '../domain/wager'
import { t } from '../i18n'
import { queryOfView } from '../pageView'
import Help from './help/Help'
import Why from '../learn/Why'
import Link from '../Link'
import { redirect } from '../navigation'
import { getOwner, hasAccount, nameOf, useAccount } from './account'
import { ApiError, call } from './api'
import BlockButton from './BlockButton'
import type { components } from './api-types'
import { amountInWords, toAmount } from './bets'
import { problemOfOwn } from './checks'
import { claimPath, formatDay, fullName, inWords, toEntry, type Claim } from './claims'
import { dropDraft, readDraft, writeDraft } from './drafts'
import Certainty from './Certainty'
import { NumbersField } from './fields'
import { focusOnMount } from './focusOnMount'
import { inMembers } from './groups'
import GuestPage from './GuestPage'
import GuestWagers from './GuestWagers'
import { invalid } from './invalid'
import { linkInAddress, draftOf, needsLogin, whichOf } from './invitationLink'
import { keepForAnswer } from './keepForAnswer'
import LoadFailed from './LoadFailed'
import { BY_EMAIL } from './byEmail'
import LogInFirst from './LogInFirst'
import { CARD, NOTE } from './looks'
import { AmountPicker } from '../components/AmountField'
import { account, guest } from './table/people'
import Bubble from '../ui/Bubble'
import { QUESTION } from '../ui/seats'
import Split from '../ui/Split'
import TableOf, { type Seat } from '../ui/TableOf'
import { OfflineNote } from './notes'
import { numbersFor } from './ownNumbers'
import { preload } from './preload'
import { ownerOfAddress } from './returnAddress'
import type { Joined } from './roundActions'
import { asUser } from './session'
import { whenItStarts } from './startRule'
import { MembersOnly } from './shell'
import { toNextOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, Page, TextArea } from '../ui'
import { useArrival } from './useArrival'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { isOver, useLookup } from './useLookup'
import { usePrivateAddress } from './usePrivateAddress'
import { useRequest } from './useRequest'

type Offer = components['schemas']['Offer']
type Offered = NonNullable<Offer['claim']>

interface Draft {
  numbers: Prediction[]
  note: string
  maxBet: Decimal
  /** What the user had seen when they typed this. They must not agree to something else by accident. */
  terms: string
  /** What it takes to show it when there is no claim any more */
  about: Pick<Offered, 'outcomes' | 'stakes'>
}

/**
 * An invitation. Whoever has its link sees who invites; what it is about is only shown after a login. The start
 * page leads here too, without the token: see `needsLogin`.
 */
export default function JoinPage({ onLoaded }: { onLoaded: () => void }) {
  const [link] = useState(linkInAddress)
  const account = useAccount()
  // After a logout, the page still belongs to whoever has left it open
  if (hasAccount(account) || ownerOfAddress() !== null || needsLogin(link)) {
    return (
      <MembersOnly title={t('Invitation')}>
        <ForMember link={link} onLoaded={onLoaded} />
      </MembersOnly>
    )
  }
  return <ForVisitor link={link} isNew={account.kind === 'new'} onLoaded={onLoaded} />
}

const useOffer = (link: string, asks: (request: Promise<Offer>) => Promise<Offer>) =>
  useLookup(() => asks(call('post', '/invitations/lookup', { body: whichOf(link) })))

function Failed({
  failure,
  link,
  onRetry,
}: {
  failure: ApiError
  /** For a user who can have typed something */
  link?: string
  onRetry: () => void
}) {
  if (isOver(failure)) return <Over link={link} />
  return (
    <LoadFailed
      title={t('This invitation could not be loaded')}
      failure={failure}
      onRetry={onRetry}
    />
  )
}

function Over({ link }: { link?: string }) {
  return (
    <Page title={t('This invitation does not work any more')} headingRef={focusOnMount}>
      <div className="mt-2 space-y-4 text-gray-700">
        {link && needsLogin(link) ? (
          <p>
            {t(
              'You have answered it, or it was withdrawn or is older than 7 days, or you have blocked whoever has sent it. Perhaps the wager has started already.'
            )}
          </p>
        ) : (
          <p>
            {t(
              'Each link is for one person, works once and for 7 days. This one was used, is too old, or was withdrawn. Perhaps the wager has started already, or a part of the link is missing.'
            )}
          </p>
        )}
        <p>{t('Ask for a new link if you want to take part.')}</p>
        {link && <Typed link={link}>{t('Your numbers are not saved. You had typed:')}</Typed>}
      </div>
    </Page>
  )
}

/** What the user has typed for this invitation and cannot send any more. It stays until they leave the page. */
function Typed({ link, children }: { link: string; children: ReactNode }) {
  const [{ owner, draft }] = useState(() => {
    const owner = getOwner()
    return { owner, draft: readDraft<Draft>(draftOf(link), owner, null) }
  })
  useEffect(() => {
    if (!draft) return
    writeDraft(draftOf(link), owner, null, draft) // for a reload
    return () => dropDraft(draftOf(link))
  }, [link, owner, draft])
  if (!draft) return null
  return (
    <>
      <p>{children}</p>
      <p className={`${CARD} text-sm wrap-anywhere whitespace-pre-wrap text-gray-900`}>
        {typedText(draft)}
      </p>
    </>
  )
}

const hasInviter = ({ inviter }: Offer) => inviter.username !== null
const titleOf = (offer: Offer) =>
  hasInviter(offer)
    ? t('{name} invites you to a wager', { name: fullName(offer.inviter) })
    : t('You are invited to a wager')

const justAsk = <T,>(request: Promise<T>) => request

function ForVisitor({
  link,
  isNew,
  onLoaded,
}: {
  link: string
  isNew: boolean
  onLoaded: () => void
}) {
  const { offer, failure, look } = useOffer(link, justAsk)
  const [hasDeclined, setHasDeclined] = useState(false)
  useArrival((offer !== null && !offer.answered) || failure !== null, onLoaded)
  if (hasDeclined) return <Declined />
  if (offer?.answered) return <GuestPage onLoaded={onLoaded} />
  if (failure) return <Failed failure={failure} onRetry={() => void look()} />
  if (!offer) return <Page title={t('Loading…')}>{null}</Page>
  return (
    <Split table={<AtTable offer={offer} />}>
      <h1
        tabIndex={-1}
        className="text-2xl font-semibold wrap-anywhere text-gray-900 focus:outline-none"
      >
        {titleOf(offer)}
      </h1>
      <div className="mt-3 space-y-4 text-gray-700">
        <p>
          {t(
            'A wager between friends: everybody says how likely something is, and whoever is further off pays the others. This site only does the calculation. No money goes through it.'
          )}
        </p>
        <LogInFirst isNew={isNew}>
          {t('You see what it is about after you have logged in.')}
        </LogInFirst>
        <Decline offer={offer} link={link} onDeclined={() => setHasDeclined(true)} />
      </div>
    </Split>
  )
}

/** Who sits there already. Before the login, one sees only who invites. */
function AtTable({ offer: { inviter, claim } }: { offer: Offer }) {
  const you: Seat = { id: 'you', name: t('You'), isYou: true, person: null }
  const seatOf = ({ kind, name, username }: Offered['people'][number], i: number): Seat => ({
    ...{ id: String(i), isYou: false, isGuest: kind === 'guest' },
    name: name ?? fullName({ name, username }),
    person: username ? account(username, name) : guest(name ?? ''),
    says: <Bubble isDark>{t('ready')}</Bubble>,
  })
  const others = claim
    ? [
        ...claim.people.map(seatOf),
        ...claim.invited.map((label, i) => ({
          ...{ id: `invited ${i}`, name: label === BY_EMAIL ? t('Invited by email') : label },
          ...{ isYou: false, person: guest(label), says: <Bubble>{t('hm…')}</Bubble> },
        })),
      ]
    : inviter.username
      ? [seatOf({ ...inviter, kind: 'account' }, 0)]
      : []
  return (
    <TableOf label={t('Who takes part')} seats={[you, ...others]}>
      <p className={QUESTION}>{claim ? claim.text : t('What do you think?')}</p>
    </TableOf>
  )
}

function Decline({
  offer,
  link,
  onDeclined,
}: {
  offer: Offer
  link: string
  onDeclined: () => void
}) {
  const [isAsked, setIsAsked] = useState(false)
  const { error, run } = useRequest()
  const isOpen = useIsOpen()
  const decline = () =>
    run(async () => {
      const request = call('post', '/invitations/decline', { body: whichOf(link) })
      await (needsLogin(link) ? asUser(request) : request)
      dropDraft(draftOf(link))
      void preload() // the start page must not show it any more
      if (isOpen()) onDeclined()
    })
  return (
    <>
      <Button look="quiet" onClick={() => setIsAsked(true)}>
        {t('Do not take part')}
      </Button>
      {error && <ErrorText>{error}</ErrorText>}
      <ConfirmDialog
        isOpen={isAsked}
        onClose={() => setIsAsked(false)}
        onConfirm={() => void decline()}
        title={t('Do not take part?')}
        message={`${t('{name} sees that you do not take part.', {
          name: offer.inviter.name ?? t('Whoever has invited you'),
        })} ${needsLogin(link) ? t('The invitation ends.') : t('This link stops working.')}`}
        confirmLabel={t('Do not take part')}
      />
    </>
  )
}

function Declined() {
  return (
    <Page title={t('You do not take part')} headingRef={focusOnMount}>
      <p className="mt-2 text-gray-700">
        <Trans
          text="If you change your mind, ask for a new link. {link}"
          link={<Link to="landing">{t('Go to the home page')}</Link>}
        />
      </p>
    </Page>
  )
}

function Blocked({ username }: { username: string }) {
  return (
    <Page title={t('{username} is blocked', { username })} headingRef={focusOnMount}>
      <p className="mt-2 text-gray-700">
        <Trans
          text="You do not take part. {username} does not notice that you have blocked them. You can undo it on your {link}. {link2}"
          username={username}
          link={<Link to="account">{t('account page')}</Link>}
          link2={<Link to="landing">{t('Go to the home page')}</Link>}
        />
      </p>
    </Page>
  )
}

function ForMember({ link, onLoaded }: { link: string; onLoaded: () => void }) {
  const { isForeign } = usePrivateAddress('invitation')
  if (isForeign) return null
  return <Invitation link={link} onLoaded={onLoaded} />
}

function Invitation({ link, onLoaded }: { link: string; onLoaded: () => void }) {
  const account = useAccount()
  const { offer, failure, look, end } = useOffer(link, asUser)
  const [hasDeclined, setHasDeclined] = useState(false)
  const [blocked, setBlocked] = useState<string | null>(null)
  useArrival((offer !== null && !offer.answered) || failure !== null, onLoaded)
  if (hasDeclined) return <Declined />
  if (offer?.answered) return <GuestPage onLoaded={onLoaded} />
  if (blocked) return <Blocked username={blocked} />
  if (failure) return <Failed failure={failure} link={link} onRetry={() => void look()} />
  if (!offer?.claim) return <Page title={t('Loading…')}>{null}</Page>
  if (offer.joined) {
    const isOwn = hasAccount(account) && offer.inviter.username === account.username
    return (
      <Page
        title={isOwn ? t('This link is for somebody else') : t('You take part already')}
        headingRef={focusOnMount}
      >
        <p className="mt-2 text-gray-700">
          {isOwn
            ? t(
                'You have made this invitation. Send the link to the person whom you want to invite.'
              )
            : t('Each person needs a link of their own.')}{' '}
          <Link to="claims" suffix={`/${offer.joined}`}>
            {t('Open the wager')}
          </Link>
        </p>
        <div className="mt-4 space-y-4 text-gray-700">
          <Typed link={link}>
            {t('This is what you typed here last. Compare it with your numbers in the wager:')}
          </Typed>
        </div>
      </Page>
    )
  }
  return (
    <JoinForm
      link={link}
      offer={offer}
      claim={offer.claim}
      onChanged={look}
      onOver={end}
      onDeclined={() => setHasDeclined(true)}
      onBlocked={setBlocked}
    />
  )
}

/** For a user who has to put it somewhere else */
function typedText({ numbers, note, maxBet, about: { outcomes, stakes } }: Draft): string {
  const { probabilities } = toEntry({ numbers: numbersFor(asOutcomes(outcomes), numbers), note })
  return [
    inWords(
      outcomes.map((label, id) => ({ id, label })),
      probabilities
    ),
    t('Up to {amount}', { amount: amountInWords(toAmount(maxBet), stakes) }),
    note.trim(),
  ]
    .filter(Boolean)
    .join('\n')
}

/** What the server has of the user: that of an earlier try, if the answer to it was lost. */
function savedOf(claim: Claim) {
  const me = claim.participants.find(p => p.kind === 'you')!.id
  const round = claim.waiting ?? claim.rounds[claim.rounds.length - 1]
  const entry = claim.entries.find(e => e.participant === me && e.round === round.number)!
  const people = claim.waiting?.people ?? claim.rounds[claim.rounds.length - 1].participants
  const { maxBet } = people.find(p => p.participant === me)!
  return { probabilities: entry.probabilities, note: entry.note, maxBet: maxBet! }
}

const asOutcomes = (labels: string[]): Outcome[] =>
  labels.map((label, i) => ({ id: String(i), label, touched: true }))

function JoinForm({
  link,
  offer,
  claim,
  onChanged,
  onOver,
  onDeclined,
  onBlocked,
}: {
  link: string
  offer: Offer
  claim: Offered
  /** Loads the present state */
  onChanged: () => Promise<ApiError | null>
  onOver: (why: ApiError) => void
  onDeclined: () => void
  onBlocked: (username: string) => void
}) {
  const account = useAccount()
  const { username } = offer.inviter
  const outcomes = asOutcomes(claim.outcomes)
  const name = draftOf(link)
  const { draft, change, clear } = useDraft<Draft>(
    name,
    () => ({
      ...{ numbers: [], note: '', maxBet: new Decimal(0), terms: claim.terms },
      about: { outcomes: claim.outcomes, stakes: claim.stakes },
    }),
    () => null
  )
  const numbers = numbersFor(outcomes, draft.numbers)
  const { busy, problem, error, run } = useRequest()
  const isOpen = useIsOpen()
  const hasChanged = draft.terms !== claim.terms
  const headingRef = useRef<HTMLHeadingElement>(null)

  const join = () =>
    run(async () => {
      const own = { ...toEntry({ numbers, note: draft.note }), maxBet: toAmount(draft.maxBet) }
      const problem = problemOfOwn(own)
      if (problem) throw invalid(problem.message, problem.field)
      const { terms } = claim // which the user sees now
      change({ terms, about: { outcomes: claim.outcomes, stakes: claim.stakes } })
      try {
        const joined = await asUser(
          call('post', '/invitations/join', { body: { ...whichOf(link), terms, ...own } })
        )
        void preload()
        const saved = savedOf(joined)
        const isSaved = JSON.stringify(saved) === JSON.stringify(own)
        if (!isSaved && !joined.may.answer) {
          // Too late to change them: the page says that the user takes part, and what they had typed
          const why = await onChanged()
          if (why) throw why
          return
        }
        if (!isSaved)
          keepForAnswer(joined, { own: numbers, note: draft.note, maxBet: draft.maxBet })
        clear()
        if (!isOpen()) return
        redirect(claimPath(joined.id) + (isSaved ? '' : queryOfView('answer')), {
          joined: isSaved ? 'now' : 'earlier',
        } satisfies Joined)
      } catch (error) {
        if (!(error instanceof ApiError)) throw error
        // Never sent again by itself: the user has to see what is different
        const isChanged = error.code === 'conflict' || error.code === 'takes_part'
        const why = isChanged ? await onChanged() : error
        if (why && isOver(why)) {
          // Perhaps the inviter has typed the numbers in the meantime: then the link leads to them
          const present = await onChanged()
          if (present) onOver(why)
          return
        }
        if (why) throw why
        headingRef.current?.focus()
      }
    })
  return (
    <Split
      table={<AtTable offer={offer} />}
      form={{
        'aria-label': t('Your numbers'),
        onKeyDownCapture: toNextOnEnter,
        onSubmit: event => {
          event.preventDefault()
          void join()
        },
      }}
      foot={
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <Button submit wide look="primary">
              {busy ? t('Sending…') : t('Take part')}
            </Button>
          </div>
          <div className="shrink-0">
            <Decline offer={offer} link={link} onDeclined={onDeclined} />
          </div>
        </div>
      }
    >
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-sm font-medium wrap-anywhere text-gray-700 focus:outline-none"
      >
        {titleOf(offer)}
      </h1>
      {hasChanged && (
        <p
          role="alert"
          className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-gray-900"
        >
          {t(
            'The wager has changed since you have typed your numbers, and nothing was sent. Read it again, and check your numbers before you take part.'
          )}
        </p>
      )}
      <section aria-labelledby="offered" className="mt-1">
        <h2 id="offered" className="text-2xl font-semibold wrap-anywhere text-gray-900">
          {claim.text}
        </h2>
        {claim.details && <p className={NOTE}>{claim.details}</p>}
        {claim.expectedOn && (
          <p className="mt-1 text-sm text-gray-700">
            {t('Known by {day}', { day: formatDay(claim.expectedOn) })}
          </p>
        )}
      </section>
      <OfflineNote>
        {t('You can only take part with one. What you type stays here until you close this tab.')}
      </OfflineNote>
      <FormProblem value={problem}>
        <div className="mt-6 space-y-7">
          <div>
            <h3 className={HEADING}>{t('How likely is it?')}</h3>
            <NumbersField
              whose={t('Your')}
              outcomes={outcomes}
              numbers={numbers}
              onChange={numbers => change({ numbers })}
            />
            <Certainty numbers={numbers.map(n => n.probability.toNumber())} />
            <Why lesson="find" text="How do I find my number?" />
          </div>
          <TextArea
            at="note"
            label={t('Why do you think so?')}
            optional
            value={draft.note}
            onChange={note => change({ note })}
          />
          <section aria-label={t('What is at stake?')} className="space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <h3 className={`${HEADING} inline`}>{t('What is at stake?')}</h3>
                <Help topic="stake" />
              </div>
              <Why lesson="why" text="Why a stake?" />
            </div>
            <AmountPicker
              maxBet={draft.maxBet}
              stakes={claim.stakes}
              isUnitFixed
              onChange={({ maxBet }) => maxBet && change({ maxBet })}
            />
            <p className="text-sm text-gray-600">
              {t('Whoever is further off pays the others, up to this amount.')}{' '}
              {t('The others choose their own amounts. The lowest one counts for everybody.')}
            </p>
          </section>
          {offer.guest && <TakenOver inviter={offer.inviter} guest={offer.guest} />}
          {claim.groups.length > 0 && <SeenBy groups={claim.groups} />}
          <div className="text-sm text-gray-700">
            <p>
              {t(
                'Nobody sees your numbers, amount and note before the wager starts. Until then you can change them or leave.'
              )}
            </p>
            <details>
              <summary className="min-h-11 py-2 font-medium text-blue-700">
                {t('When does it start?')}
              </summary>
              <p>
                {whenItStarts()}{' '}
                {claim.groups.length > 0
                  ? t(
                      'After that, all who take part and the groups see them, and the wager counts.'
                    )
                  : t('After that, all who take part see them, and the wager counts.')}
              </p>
            </details>
            {hasAccount(account) && (
              <p className="wrap-anywhere">
                {t('You take part as {name}.', {
                  name:
                    nameOf(account) === account.username
                      ? account.username
                      : `${nameOf(account)} (${account.username})`,
                })}
              </p>
            )}
            {username && (
              <BlockButton
                person={{ ...offer.inviter, username }}
                onBlocked={() => {
                  clear()
                  onBlocked(username)
                }}
              />
            )}
          </div>
          {error && <ErrorText>{error}</ErrorText>}
        </div>
      </FormProblem>
    </Split>
  )
}

const HEADING = 'font-semibold text-gray-900'

/** The link is for a person, so it brings along all that the inviter has written down for them. */
function TakenOver({
  inviter,
  guest: { name, wagers },
}: {
  inviter: Offer['inviter']
  guest: NonNullable<Offer['guest']>
}) {
  return (
    <section aria-labelledby="taken-over" className="space-y-3 text-sm text-gray-700">
      <h3 id="taken-over" className={`text-base ${HEADING}`}>
        {t('Are you {name}?', { name })}
      </h3>
      <p>
        {t(
          '{inviter} has bet with you under this name, without an account. If you take part, these wagers become yours too, and this cannot be undone. If they are not yours, do not take part: the link is for somebody else.',
          { inviter: fullName(inviter) }
        )}
      </p>
      <GuestWagers wagers={wagers} />
    </section>
  )
}

/** Whoever joins agrees that these see it too. */
function SeenBy({ groups }: { groups: Offered['groups'] }) {
  return (
    <section aria-labelledby="groups" className="text-sm text-gray-700">
      <h3 id="groups" className={`text-base ${HEADING}`}>
        {t('Who else can see it?')}
      </h3>
      <ul aria-labelledby="groups" className="wrap-anywhere text-gray-900">
        {groups.map(({ name, members, member }, i) => (
          <li key={i}>
            {name}, {inMembers(members)}
            {member && `, ${t('you are one of them')}`}
          </li>
        ))}
      </ul>
      <p>
        {t(
          'Everybody there, now or later, sees all numbers, notes and amounts, also yours, after the start, and who has to pay. If you take part, you agree to that.'
        )}
      </p>
    </section>
  )
}

import Decimal from 'decimal.js'
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { getStakeName } from '../domain/stakes'
import type { Outcome, Prediction } from '../domain/wager'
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
import { AmountField, NumbersField } from './fields'
import { focusOnMount } from './focusOnMount'
import { invalid } from './invalid'
import { draftOf, needsLogin, whichOf } from './invitationLink'
import { keepForAnswer } from './keepForAnswer'
import { CARD, NOTE } from './looks'
import { OfflineNote } from './notes'
import { numbersFor } from './ownNumbers'
import { preload } from './preload'
import { fromHere, ownerOfAddress } from './returnAddress'
import type { Joined } from './roundActions'
import { asUser } from './session'
import { whenItStarts } from './startRule'
import { MembersOnly } from './shell'
import { toNextOnEnter } from './toNumbersOnEnter'
import { Button, ErrorText, Page, TextArea } from './ui'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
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
  const [link] = useState(() => window.location.hash.slice(1))
  const account = useAccount()
  // After a logout, the page still belongs to whoever has left it open
  if (hasAccount(account) || ownerOfAddress() !== null || needsLogin(link)) {
    return (
      <MembersOnly title="Invitation">
        <ForMember link={link} onLoaded={onLoaded} />
      </MembersOnly>
    )
  }
  return <ForVisitor link={link} isNew={account.kind === 'new'} onLoaded={onLoaded} />
}

interface Found {
  offer: Offer | null
  failure: ApiError | null
}

/** Asks the server about the invitation, and again on `look`. */
function useOffer(link: string, asks: (request: Promise<Offer>) => Promise<Offer>) {
  const [found, setFound] = useState<Found>({ offer: null, failure: null })
  const isOpen = useIsOpen()
  const ask = () =>
    asks(call('post', '/invitations/lookup', { body: whichOf(link) })).then(
      (offer): Found => ({ offer, failure: null }),
      (failure: unknown): Found => {
        if (!(failure instanceof ApiError)) throw failure
        return { offer: null, failure }
      }
    )
  const show = (next: Found) => {
    if (isOpen()) setFound(next)
  }
  const start = useEffectEvent(() => ask().then(show))
  useEffect(() => {
    void start()
  }, [])
  const look = async () => {
    const next = await ask()
    // What was typed must not disappear with the claim, only because the connection has
    if (next.offer || isOver(next.failure!) || !found.offer) show(next)
    return next.failure
  }
  return { ...found, look, end: (failure: ApiError) => show({ offer: null, failure }) }
}

const isOver = (error: ApiError) => ['invitation_over', 'invalid_request'].includes(error.code)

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
    <Page title="This invitation could not be loaded">
      <div className="mt-6 space-y-3">
        <ErrorText>{failure.message}</ErrorText>
        <Button onClick={onRetry}>Try again</Button>
      </div>
    </Page>
  )
}

function Over({ link }: { link?: string }) {
  return (
    <Page title="This invitation does not work any more" headingRef={focusOnMount}>
      <div className="mt-2 space-y-4 text-gray-700">
        {link && needsLogin(link) ? (
          <p>
            You have answered it, or it was withdrawn or is older than 7 days, or you have blocked
            whoever has sent it. Perhaps the wager has started already.
          </p>
        ) : (
          <p>
            Each link is for one person, works once and for 7 days. This one was used, is too old,
            or was withdrawn. Perhaps the wager has started already, or a part of the link is
            missing.
          </p>
        )}
        <p>Ask for a new link if you want to take part.</p>
        {link && <Typed link={link}>Your numbers are not saved. You had typed:</Typed>}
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
    ? `${fullName(offer.inviter)} invites you to a wager`
    : 'You are invited to a wager'

function useArrival(isThere: boolean, onLoaded: () => void) {
  const arrived = useEffectEvent(onLoaded)
  useEffect(() => {
    if (isThere) arrived()
  }, [isThere])
}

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
  useArrival(offer !== null || failure !== null, onLoaded)
  if (hasDeclined) return <Declined />
  if (failure) return <Failed failure={failure} onRetry={() => void look()} />
  if (!offer) return <Page title="Loading…">{null}</Page>
  return (
    <Page title={titleOf(offer)}>
      <div className="mt-2 space-y-4 text-gray-700">
        <p>
          A wager between friends: everybody says how likely something is, and whoever is further
          off pays the others. This site only does the calculation. No money goes through it.
        </p>
        <p>
          You see what it is about after you have logged in. An account needs only an email address
          and costs nothing: see <Link to="privacy">what is stored, and who can read it</Link>.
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
        <Decline offer={offer} link={link} onDeclined={() => setHasDeclined(true)} />
      </div>
    </Page>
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
      <Button onClick={() => setIsAsked(true)}>Do not take part</Button>
      {error && <ErrorText>{error}</ErrorText>}
      <ConfirmDialog
        isOpen={isAsked}
        onClose={() => setIsAsked(false)}
        onConfirm={() => void decline()}
        title="Do not take part?"
        message={`${offer.inviter.name ?? 'Whoever has invited you'} sees that you do not take part. ${needsLogin(link) ? 'The invitation ends.' : 'This link stops working.'}`}
        confirmLabel="Do not take part"
      />
    </>
  )
}

function Declined() {
  return (
    <Page title="You do not take part" headingRef={focusOnMount}>
      <p className="mt-2 text-gray-700">
        If you change your mind, ask for a new link. <Link to="landing">Go to the home page</Link>
      </p>
    </Page>
  )
}

function Blocked({ username }: { username: string }) {
  return (
    <Page title={`${username} is blocked`} headingRef={focusOnMount}>
      <p className="mt-2 text-gray-700">
        You do not take part. {username} does not notice that you have blocked them. You can undo it
        on your <Link to="account">account page</Link>.{' '}
        <Link to="landing">Go to the home page</Link>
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
  useArrival(offer !== null || failure !== null, onLoaded)
  if (hasDeclined) return <Declined />
  if (blocked) return <Blocked username={blocked} />
  if (failure) return <Failed failure={failure} link={link} onRetry={() => void look()} />
  if (!offer?.claim) return <Page title="Loading…">{null}</Page>
  if (offer.joined) {
    const isOwn = hasAccount(account) && offer.inviter.username === account.username
    return (
      <Page
        title={isOwn ? 'This link is for somebody else' : 'You take part already'}
        headingRef={focusOnMount}
      >
        <p className="mt-2 text-gray-700">
          {isOwn
            ? 'You have made this invitation. Send the link to the person whom you want to invite. '
            : 'Each person needs a link of their own. '}
          <Link to="claims" suffix={`/${offer.joined}`}>
            Open the wager
          </Link>
        </p>
        <div className="mt-4 space-y-4 text-gray-700">
          <Typed link={link}>
            This is what you typed here last. Compare it with your numbers in the wager:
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
    `Up to ${amountInWords(toAmount(maxBet), stakes)}`,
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
  const { busy, error, run } = useRequest()
  const isOpen = useIsOpen()
  const hasChanged = draft.terms !== claim.terms
  const headingRef = useRef<HTMLHeadingElement>(null)

  const join = () =>
    run(async () => {
      const own = { ...toEntry({ numbers, note: draft.note }), maxBet: toAmount(draft.maxBet) }
      const problem = problemOfOwn(own)
      if (problem) throw invalid(problem)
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
        redirect(claimPath(joined.id) + (isSaved ? '' : '#answer'), {
          joined: isSaved ? 'now' : 'earlier',
        } satisfies Joined)
      } catch (error) {
        if (!(error instanceof ApiError)) throw error
        // Never sent again by itself: the user has to see what is different
        const isChanged = error.code === 'conflict' || error.code === 'takes_part'
        const why = isChanged ? await onChanged() : error
        if (why && isOver(why)) return onOver(why)
        if (why) throw why
        headingRef.current?.focus()
      }
    })
  return (
    <Page title={titleOf(offer)} headingRef={headingRef}>
      {hasChanged && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-gray-900"
        >
          The wager has changed since you have typed your numbers, and nothing was sent. Read it
          again, and check your numbers before you take part.
        </p>
      )}
      <section aria-labelledby="offered" className={`${CARD} mt-4 space-y-3 text-sm text-gray-900`}>
        <h2 id="offered" className="text-lg font-semibold wrap-anywhere">
          {claim.text}
        </h2>
        {claim.details && <p className={NOTE}>{claim.details}</p>}
        <dl className="space-y-1">
          <Row name="Outcomes">{claim.outcomes.join(', ')}</Row>
          {claim.expectedOn && <Row name="Result expected on">{formatDay(claim.expectedOn)}</Row>}
          <Row name="Bet in">{getStakeName(claim.stakes)}</Row>
        </dl>
        {claim.earlierRounds > 0 && (
          <p>
            There {claim.earlierRounds === 1 ? 'was a round' : `were ${claim.earlierRounds} rounds`}{' '}
            before, without you. You see {claim.earlierRounds === 1 ? 'its' : 'their'} numbers when
            the new round starts, and you neither win nor lose anything in{' '}
            {claim.earlierRounds === 1 ? 'it' : 'them'}.
          </p>
        )}
        <div>
          <p id="who" className="text-gray-600">
            Who takes part
          </p>
          <ul aria-labelledby="who" className="wrap-anywhere">
            {claim.people.map((person, i) => (
              <li key={i}>
                {fullName(person)}
                {person.kind === 'guest' && ', without an account'}
              </li>
            ))}
            {claim.invited.map((label, i) => (
              <li key={`invited-${i}`}>{label === BY_EMAIL ? label : `${label}, invited`}</li>
            ))}
          </ul>
        </div>
      </section>
      <OfflineNote>
        You can only take part with one. What you type stays here until you close this tab.
      </OfflineNote>
      <form
        noValidate
        aria-label="Your numbers"
        onKeyDownCapture={toNextOnEnter}
        onSubmit={event => {
          event.preventDefault()
          void join()
        }}
        className="mt-6 space-y-6"
      >
        <div>
          <p className="mb-2 font-medium text-gray-900">How sure are you?</p>
          <NumbersField
            outcomes={outcomes}
            numbers={numbers}
            onChange={numbers => change({ numbers })}
          />
        </div>
        <TextArea label="Why?" optional value={draft.note} onChange={note => change({ note })} />
        <div>
          <AmountField
            label="You bet at most"
            maxBet={draft.maxBet}
            stakes={claim.stakes}
            isUnitFixed
            onChange={({ maxBet }) => maxBet && change({ maxBet })}
          />
          <p className="mt-2 text-sm text-gray-600">
            The lowest amount of all counts for everybody: whoever is further off pays the others,
            up to that.
          </p>
        </div>
        <p className="text-sm text-gray-700">
          Nobody sees your numbers, amount and note before the{' '}
          {claim.earlierRounds > 0 ? 'round' : 'wager'} starts. Until then you can change them or
          leave. After that, all who take part see them, and the bet counts.{' '}
          {whenItStarts(claim.earlierRounds + 1)}
        </p>
        {hasAccount(account) && (
          <p className="text-sm wrap-anywhere text-gray-700">
            You take part as <strong>{nameOf(account)}</strong>
            {nameOf(account) !== account.username && ` (${account.username})`}.
          </p>
        )}
        {error && <ErrorText>{error}</ErrorText>}
        <div className="flex flex-wrap gap-3">
          <Button submit look="primary">
            {busy ? 'Sending…' : 'Take part'}
          </Button>
          <Decline offer={offer} link={link} onDeclined={onDeclined} />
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
      </form>
    </Page>
  )
}

/** How the server calls somebody whose address was typed */
const BY_EMAIL = 'Invited by email'

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-x-2">
      <dt className="text-gray-600">{name}</dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  )
}

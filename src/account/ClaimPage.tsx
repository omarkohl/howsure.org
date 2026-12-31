import Trans from '../i18n/Trans'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { t, listOf } from '../i18n'
import Link from '../Link'
import { navigate, redirect } from '../navigation'
import { pathFor } from '../routes'
import { getOwner } from './account'
import { asUser } from './session'
import { ApiError, call } from './api'
import Decision from './Decision'
import { EditForm, UpdateForm } from './ClaimForms'
import AnswerForm from './AnswerForm'
import { BetForm } from './BetForm'
import CancelDialog, { type AskedCancel } from './CancelDialog'
import { amountInWords } from './bets'
import ChangeForm from './ChangeForm'
import type { Resolving } from './ClaimKeys'
import ClaimLog from './ClaimLog'
import ClaimNow from './ClaimNow'
import ClaimFacts from './ClaimFacts'
import Folds from './Folds'
import { FormMessage } from './formMessage'
import { PARTS, type Part as PagePart } from './claimViews'
import {
  formatDay,
  hasOthers,
  hashOfAgain,
  isWager,
  kindInWords,
  peopleOf,
  resultInWords,
  withoutServer,
  type Claim,
} from './claims'
import { mailsInWords, type NewGuest, type Told } from './linkMails'
import NewGuestLinks from './NewGuestLinks'
import type { NotStarted } from './NewPage'
import { CopyNote, OfflineNote, type Copy } from './notes'
import { dropWaitingFor, withNumbers, withWaiting } from './outbox'
import { forgetClaim } from './keepCopy'
import MoreActions, { type Action } from './MoreActions'
import { LeaveButton, YouHaveLeft } from './Leaving'
import InviteForm from './InviteForm'
import KindBadge from './KindBadge'
import { mark, paysInWords, transferInWords } from './payments'
import { CopyButton, WhereTheLogIs, type Copied } from './MyCopy'
import type { OnMark } from './PaymentsNow'
import { preload } from './preload'
import ProposalBadge from './ProposalBadge'
import ProposalCard from './ProposalCard'
import ProposeForm from './ProposeForm'
import {
  hasOtherVote,
  newsOf,
  ownVote,
  proposalOf,
  proposeName,
  proposeToCancel,
  proposeToShare,
  questionOf,
  stateOf,
  vote,
  whatIsAsked,
  type Proposal,
  type VoteAction,
} from './proposals'
import ResultPanel from './ResultPanel'
import {
  answerName,
  comeBack,
  hasChanged,
  leave,
  hasLeft,
  missingOf,
  orPresentState,
  request,
  type Joined,
  type RoundAction,
} from './roundActions'
import GroupClaim from './GroupClaim'
import PublicLink, { type LinkChange } from './PublicLink'
import PublicLinkForm from './PublicLinkForm'
import ShareForm, { type Part } from './ShareForm'
import SharedWith, { type SharedGroup } from './SharedWith'
import {
  canShare,
  groupsSeeWithdrawal,
  logsSeen,
  updateName,
  whoSeesClaim,
  onlyYouSeeIt,
} from './sharing'
import RoundDialog, { type AskedAction } from './RoundDialog'
import { useShortcuts } from './shortcuts'
import { Button, ErrorText, Page } from '../ui'
import Split from '../ui/Split'
import WagerTable from './WagerTable'
import { useArrival } from './useArrival'
import { useHashView } from './useHashView'
import { useLoad } from './useLoad'
import { useIsOpen } from './useIsOpen'
import { useWaiting } from './useWaiting'
import { useWhenVisible } from './useWhenVisible'
import Waiting from './Waiting'
import WaitingRound from './WaitingRound'
import { usePageTitle } from './usePageTitle'
import { useRequest } from './useRequest'
import { useTryKey } from './useTryKey'

/** The page of an invitation, or of the claim that this is a copy of, has led here. A reload does not say it again. */
function messageOnArrival(claim: Claim): string {
  const { joined, copied, notStarted, ...told } = (window.history.state ?? {}) as Joined &
    Copied &
    NotStarted &
    Partial<Told>
  const aboutMails = mailsInWords(told)
  if (aboutMails) {
    window.history.replaceState({ newGuests: told.newGuests }, '', window.location.href)
    return aboutMails
  }
  if (!joined && !copied && !notStarted) return ''
  window.history.replaceState(null, '', window.location.href)
  if (notStarted)
    return t('The prediction is saved, but the wager has not started. {notStarted}', { notStarted })
  if (copied) return `${t('This is your own copy.')} ${onlyYouSeeIt(claim)}.`
  return joined === 'earlier'
    ? t(
        'You take part already, with the numbers of your first try. What you have typed since is in this form: “Save” replaces the first numbers.'
      )
    : claim.waiting
      ? t('You take part.')
      : t('You take part. Everybody has answered, so the wager has started.')
}

/** Whether to ask for the result at once: a key in a list has led here. If the others have to agree, that is a form. */
function resolvesOnArrival({ may }: Claim): boolean {
  if (!(window.history.state as Resolving | null)?.resolves) return false
  const hash = !may.setResult && may.proposeResult ? '#propose' : window.location.hash
  window.history.replaceState(null, '', window.location.pathname + hash)
  return may.setResult
}

type Invitation = NonNullable<Claim['waiting']>['invitations'][number]

const FORMS = [
  'update',
  'edit',
  'bet',
  'answer',
  'invite',
  'propose',
  'change',
  'share',
  'show',
  'publish',
] as const
const VIEWS = [...PARTS, ...FORMS] as const
type View = (typeof VIEWS)[number]

const isTab = (view: View): view is PagePart => !isForm(view)
const isForm = (view: View) => (FORMS as readonly View[]).includes(view)

/** The address can be older than the claim. */
function possible(view: View, claim: Claim): boolean {
  const { may, waiting } = claim
  if (view === 'update') return may.addEntry && !waiting
  if (view === 'bet') return may.addRound
  if (view === 'edit') return may.edit
  if (view === 'answer') return may.answer
  if (view === 'invite') return may.manageRound
  if (view === 'propose') return may.proposeResult
  if (view === 'change') return may.proposeChange
  if (view === 'share') return canShare(claim)
  if (view === 'show') return may.proposeShare
  if (view === 'publish') return may.proposeLink
  return true
}

/** What has become of the round that waited, between two states of the page */
function newsOfRound(before: Claim, now: Claim): string | null {
  if ((before.waiting === null) === (now.waiting === null)) return null
  if (now.waiting) return t('The invitations are made. Below is a link for each person.')
  return now.rounds.length > before.rounds.length
    ? t('The wager has started.')
    : t('The wager has not started. It is a prediction again.')
}

/** How often a page that waits for others looks for their answers, in ms */
const LOOK_AGAIN = 20_000

/** Until it is sent */
const waitsText = () => t('Saved on this device. It is sent when there is a connection.')

export default function ClaimPage({
  id,
  onLoaded,
}: {
  id: string
  /** The heading is the final one now */
  onLoaded: () => void
}) {
  const [isWriting, setIsWriting] = useState(false)
  // An open form is not replaced by a newer state of the claim: the server says it when that matters
  const { data, setData, copiedAt, busy, error, code, retry, look } = useLoad(
    '/claims/{id}',
    { path: { id } },
    !isWriting
  )
  const title = data?.text ?? (code === 'not_found' && t('Page not found'))
  usePageTitle(title)

  useEffect(() => {
    if (code === 'not_found') void forgetClaim(id)
  }, [code, id])

  useArrival(data !== null || error !== null, onLoaded)

  if (data) {
    const copy = { copiedAt, busy, retry }
    if (!data.takesPart) return <GroupClaim claim={data} copy={copy} onLook={look} />
    return (
      <ClaimView
        claim={data}
        copy={copy}
        onLook={look}
        onChange={setData}
        onWriting={setIsWriting}
      />
    )
  }
  if (code === 'not_found') {
    return (
      <Page title={t('Page not found')}>
        <p className="mt-2 text-gray-700">
          <Trans
            text="This page does not exist, or it is not shared with you. A wager that has not started can be withdrawn by whoever has made it. {link}."
            link={<Link to="claims">{t('Go to your predictions')}</Link>}
          />
        </p>
      </Page>
    )
  }
  return (
    <Page title={error ? t('This page could not be loaded') : t('Loading…')}>
      {error && (
        <div className="mt-6 space-y-3">
          <ErrorText>{error}</ErrorText>
          <Button onClick={retry}>{t('Try again')}</Button>
        </div>
      )}
    </Page>
  )
}

function ClaimView({
  claim: loaded,
  copy,
  onLook,
  onChange,
  onWriting,
}: {
  claim: Claim
  copy: Copy
  /** Loads the present state, without the user */
  onLook: () => void
  onChange: (claim: Claim) => void
  onWriting: (isWriting: boolean) => void
}) {
  const waiting = useWaiting(loaded.id)
  const isCopy = copy.copiedAt !== null
  const claim = withWaiting(isCopy ? withoutServer(loaded) : loaded, waiting)
  const [asksResult, setAsksResult] = useState(() => resolvesOnArrival(loaded)) // can open a form
  const { view, show, open, close } = useHashView(VIEWS, asked => possible(asked, claim))
  // Before the message, which clears the history entry
  const [newGuests, setNewGuests] = useState<NewGuest[]>(
    () => (window.history.state as Partial<Told> | null)?.newGuests ?? []
  )
  const [message, setMessageOnly] = useState(() => messageOnArrival(loaded))
  /** Why a form has closed that is not sent */
  const [refusal, setRefusal] = useState('')
  /** Not in `message`: news of the round, found in the same rendering, would take its place */
  const [aboutMails, setAboutMails] = useState('')
  const setMessage = (text: string) => {
    setMessageOnly(text)
    setAboutMails('')
    setRefusal('')
  }
  const headingRef = useRef<HTMLHeadingElement>(null)

  const inTabs = isTab(view)

  const tellWriting = useEffectEvent(onWriting)
  useEffect(() => tellWriting(!inTabs), [inTabs])

  // Back from a form, whose buttons are gone
  const wasInTabs = useRef(inTabs)
  useEffect(() => {
    if (!wasInTabs.current && inTabs) headingRef.current?.focus()
    wasInTabs.current = inTabs
  }, [inTabs])

  // Others can start or end the wager, or be the last ones to answer, while the page is open
  const proposal = loaded.proposals[0] as Proposal | undefined // never more than one
  const waitsForOthers = loaded.waiting !== null || proposal !== undefined
  useWhenVisible(
    () => {
      if (inTabs && (waitsForOthers || hasOthers(loaded))) onLook()
    },
    waitsForOthers ? LOOK_AGAIN : undefined
  )
  const { error: roundError, run, forgetSilence } = useRequest()
  const [before, setBefore] = useState(loaded)
  if (before !== loaded) {
    setBefore(loaded)
    const news = newsOf(before, loaded) ?? newsOfRound(before, loaded)
    if (news) setMessageOnly(news)
    forgetSilence()
  }

  const [asked, setAsked] = useState<AskedAction | null>(null)
  const isOpen = useIsOpen()
  const decide = ({ claim: seen, action }: AskedAction) =>
    run(async () => {
      const next = await orPresentState(seen, request(seen, action), onChange)
      if (next === null) {
        dropWaitingFor(getOwner()!, seen.id)
        await forgetClaim(seen.id) // before the page of the list keeps a new one
        void preload()
        if (isOpen()) redirect(pathFor('claims', import.meta.env.BASE_URL))
        return
      }
      onChange(next)
      void preload()
      if (action.kind === 'renew')
        setMessage(t('{label} has a new link.', { label: action.invitation.name }))
      if (action.kind === 'uninvite') setMessage(t('The invitation is withdrawn.'))
      headingRef.current?.focus() // the button is gone
    })
  const [question, setQuestion] = useState(() =>
    // Whoever has left first sees that, and can come back
    proposal && !hasLeft(loaded) && ownVote(loaded, proposal)?.agrees === null ? proposal.id : null
  )
  const [askedWithdrawal, setAskedWithdrawal] = useState<Proposal | null>(null)
  const withKey = useTryKey()
  const canVote = proposal !== undefined && !isCopy
  const decideVote = (seen: Claim, proposal: Proposal, action: VoteAction) =>
    run(async () => {
      setMessage('')
      const sent = withKey([proposal.id, action, seen.version], key =>
        vote(seen, proposal, action, key)
      )
      const next = await orPresentState(seen, sent, onChange)
      onChange(next)
      setQuestion(null)
      if (hasOtherVote(next, proposal, action)) throw hasChanged('conflict')
      void preload()
      headingRef.current?.focus() // the button is gone
    })
  const [askedCancel, setAskedCancel] = useState<AskedCancel | null>(null)
  const withCancelKey = useTryKey()
  const cancelRound = ({ claim: seen, round }: AskedCancel) =>
    run(async () => {
      const sent = withCancelKey([round.number, seen.version], key =>
        proposeToCancel(seen, round, key)
      )
      onChange(await orPresentState(seen, sent, onChange))
      void preload()
      headingRef.current?.focus() // the button is gone
    })
  const markPayment: OnMark = (settlement, isReceived) =>
    void run(async () => {
      setMessage('')
      const next = await orPresentState(loaded, mark(loaded.id, settlement.id, isReceived), now => {
        onChange(now)
        headingRef.current?.focus() // the button can be gone
      })
      onChange(next)
      const [from, to] = [settlement.from, settlement.to].map(id =>
        peopleOf(loaded).find(p => p.id === id)!
      )
      const amount = amountInWords(settlement.amount, loaded.stakes!)
      setMessage(
        isReceived
          ? t('Marked: {what} {amount}.', { what: paysInWords(from, to, true), amount })
          : from.isYou
            ? t('Not paid yet: {what}.', { what: transferInWords(amount, from, to) })
            : t('Not received yet: {what}.', { what: transferInWords(amount, from, to) })
      )
      void preload()
      headingRef.current?.focus() // the button is gone
    })
  const withShareKey = useTryKey()
  const stopSharing = (part: Part, { id: group, name }: SharedGroup) =>
    void run(async () => {
      setMessage('')
      if (part === 'wager') {
        const sent = withShareKey([group, claim.version], key =>
          proposeToShare(claim, { group, withdraw: true }, key)
        )
        onChange(await orPresentState(claim, sent, onChange)) // the page says what has become of it
        void preload()
        headingRef.current?.focus()
        return
      }
      const path = { id: claim.id, group }
      onChange(await asUser(call('delete', '/claims/{id}/shares/{group}', { path })))
      setMessage(t('{name} does not see this any more.', { name }))
      headingRef.current?.focus() // the button is gone
    })
  const changeLink = (change: LinkChange) =>
    void run(async () => {
      setMessage('')
      const path = { id: claim.id }
      const sent = asUser(
        call(change === 'renew' ? 'post' : 'delete', '/claims/{id}/link', { path })
      )
      onChange(await orPresentState(claim, sent, onChange)) // the page says what has become of it
      headingRef.current?.focus() // the button is gone
    })
  const setLeft = (leaves: boolean) =>
    void run(async () => {
      setMessage('')
      onChange(await orPresentState(claim, leaves ? leave(claim) : comeBack(claim), onChange))
      setMessage(leaves ? t('You have left the wager.') : t('You are back in the wager.'))
      void preload()
      headingRef.current?.focus() // the button is gone
    })
  const ask = (action: RoundAction) => {
    setMessage('')
    // Without a link that works, there is nothing to lose
    if (action.kind === 'renew' && action.invitation.state !== 'waiting')
      void decide({ claim, action })
    else setAsked({ claim, action })
  }

  const [answering, setAnswering] = useState<Invitation | null>(null)
  const openForm = (form: (typeof FORMS)[number]) => {
    setMessage('')
    open(form)
  }
  const onSaved = (saved: Claim, formIsOpen: boolean) => {
    onChange(saved)
    if (view !== 'bet') setMessage(t('Saved.'))
    else if (!saved.waiting) setMessage(t('The wager has started.'))
    if (formIsOpen) close()
  }

  /** The links of new people are on their way, or not */
  const onTold = (told: Told) => {
    setNewGuests(told.newGuests)
    setAboutMails(mailsInWords(told))
  }

  /** A conflict has its own place on the page */
  const textFor = (why: 'waiting' | 'conflict') => (why === 'waiting' ? waitsText() : '')
  const onNotSaved = (why: 'waiting' | 'conflict', formIsOpen: boolean) => {
    setMessage(textFor(why))
    if (formIsOpen) close()
  }
  const isSent = message === waitsText() && !waiting.some(w => !w.problem)
  const shownMessage = [
    !isSent ? message : waiting.length > 0 ? '' : t('Saved.'),
    aboutMails,
    refusal,
  ]
    .filter(Boolean)
    .join(' ')

  const closeResult = (text: string) => {
    setMessage(text)
    setAsksResult(false)
    headingRef.current?.focus() // the button is gone
  }

  const askResult = () => {
    setMessage('')
    setAsksResult(true)
  }

  const { may } = claim
  const again = () => navigate(pathFor('new', import.meta.env.BASE_URL) + hashOfAgain(claim))

  const mustVote = canVote && ownVote(claim, proposal)?.agrees === null
  // The question has a page of its own: on arrival, and when the user opens it. A new one does not open by itself, as
  // it must not take the place of what they are just reading or about to press.
  const decides =
    canVote &&
    ownVote(claim, proposal) !== undefined &&
    view === 'now' &&
    !asksResult &&
    question === proposal.id
  const openQuestion = () => {
    if (!proposal) return
    setMessage('')
    show('now')
    setQuestion(proposal.id)
    headingRef.current?.focus()
  }
  const canAct = inTabs && !asksResult
  useShortcuts([
    ...(canAct && may.addEntry && !claim.waiting
      ? [{ keys: 'u', label: updateName(claim), run: () => openForm('update') }]
      : []),
    ...(canAct && may.answer
      ? [{ keys: 'u', label: answerName(), run: () => openForm('answer') }]
      : []),
    ...(canAct && may.setResult ? [{ keys: 'r', label: resultName(claim), run: askResult }] : []),
    ...(canAct && may.proposeResult
      ? [{ keys: 'r', label: proposeName(claim), run: () => openForm('propose') }]
      : []),
    ...(canAct && may.addRound
      ? [{ keys: 'w', label: toWagerName(), run: () => openForm('bet') }]
      : []),
    ...(canAct && claim.askAgain ? [{ keys: 'a', label: againName(claim), run: again }] : []),
    ...(canAct && may.edit ? [{ keys: 'e', label: t('Edit'), run: () => openForm('edit') }] : []),
  ])

  const shown = withNumbers(claim, waiting)
  // Until they have joined with an account
  const withLinks = newGuests.filter(
    ({ name }) => !isCopy && claim.participants.some(p => p.kind === 'guest' && p.name === name)
  )
  const content = {
    now: (
      <ClaimNow claim={shown} onMark={isCopy ? null : markPayment}>
        {withLinks.length > 0 && <NewGuestLinks guests={withLinks} />}
        {proposal && (
          <ProposalCard
            claim={shown}
            proposal={proposal}
            onAnswer={canVote ? openQuestion : undefined}
            onWithdraw={canVote ? () => setAskedWithdrawal(proposal) : undefined}
          />
        )}
        {shown.waiting && (
          <WaitingRound
            claim={shown}
            isCopy={isCopy}
            hasUnsent={waiting.some(w => w.change.kind === 'answer')}
            withLink={withLinks.map(g => g.name)}
            onInvite={() => {
              setAnswering(null)
              openForm('invite')
            }}
            onAnswerFor={invitation => {
              setAnswering(invitation)
              openForm('invite')
            }}
            onAction={ask}
          />
        )}
      </ClaimNow>
    ),
    log: (
      <ClaimLog
        claim={shown}
        onDeleted={next => {
          onChange(next)
          setMessage(t('The entry is deleted.'))
          headingRef.current?.focus() // the button is gone
        }}
        onCancel={round => {
          setMessage('')
          setAskedCancel({ claim: loaded, round })
        }}
      />
    ),
    details: (
      <Details
        claim={claim}
        isCopy={isCopy}
        onEdit={() => openForm('edit')}
        onPropose={() => openForm('change')}
        onReload={onChange}
        onLeave={() => setLeft(true)}
        onShare={part => openForm(part === 'wager' ? 'show' : 'share')}
        onStopSharing={stopSharing}
        onPublish={() => openForm('publish')}
        onChangeLink={changeLink}
      />
    ),
  }

  const form = { claim, onSaved, onNotSaved, onCancel: close }
  const withoutConnection = [
    t('What you change is sent when there is a connection.'),
    claim.waiting
      ? t('But you need one to invite somebody, or to start, withdraw or leave the wager.')
      : hasOthers(claim) && t('But you need one to propose something or to answer to a proposal.'),
  ]
    .filter(Boolean)
    .join(' ')
  if (!inTabs) {
    return (
      <FormMessage value={shownMessage}>
        {view === 'update' ? (
          <UpdateForm {...form} />
        ) : view === 'edit' ? (
          <EditForm {...form} />
        ) : view === 'bet' ? (
          <BetForm {...form} onTold={onTold} />
        ) : view === 'answer' ? (
          <AnswerForm {...form} onReload={onChange} />
        ) : view === 'invite' ? (
          <InviteForm {...form} answering={answering} onReload={onChange} onTold={onTold} />
        ) : view === 'propose' ? (
          <ProposeForm
            {...form}
            onReload={now => {
              onChange(now)
              // This closes the form, which could have said it
              if (!now.may.proposeResult)
                setRefusal(t('What you have chosen in the form is not sent.'))
            }}
          />
        ) : view === 'share' || view === 'show' ? (
          <ShareForm
            key={view}
            claim={claim}
            part={view === 'show' ? 'wager' : 'log'}
            onShared={(shared, group, formIsOpen) => {
              onChange(shared)
              // Of the wager, the page itself says what is new
              if (view === 'share') {
                setMessage(
                  isWager(shared)
                    ? t('{group} sees all your numbers now.', { group })
                    : t('{group} sees this now.', { group })
                )
              } else void preload()
              if (formIsOpen) close()
            }}
            onReload={now => {
              onChange(now)
              if (!possible(view, now)) setRefusal(t('It is not shared.'))
            }}
            onCancel={close}
          />
        ) : view === 'publish' ? (
          <PublicLinkForm
            claim={claim}
            onDone={(changed, formIsOpen) => {
              onChange(changed) // the page says what is new
              void preload()
              if (formIsOpen) close()
            }}
            onReload={now => {
              onChange(now)
              if (!now.may.proposeLink)
                setRefusal(t('What you have chosen in the form is not sent.'))
            }}
            onCancel={close}
          />
        ) : view === 'change' ? (
          <ChangeForm
            {...form}
            onReload={now => {
              onChange(now)
              if (!now.may.proposeChange) setRefusal(t('Your change is not sent.'))
            }}
          />
        ) : null}
      </FormMessage>
    )
  }
  const hasFoot =
    asksResult ||
    roundError !== null ||
    mustVote ||
    [claim.askAgain, may.addEntry, may.setResult, may.proposeResult, may.addRound, may.answer].some(
      Boolean
    )
  return (
    <>
      <Split
        table={<WagerTable claim={shown} />}
        foot={
          hasFoot && (
            <>
              {decides ? (
                <Votes onVote={action => void decideVote(loaded, proposal, action)} />
              ) : asksResult ? (
                <ResultPanel
                  claim={claim}
                  onSaved={(saved, text) => {
                    onChange(saved)
                    closeResult(text)
                  }}
                  onNotSaved={why => closeResult(textFor(why))}
                  onCancel={() => closeResult('')}
                />
              ) : (
                <Actions
                  claim={claim}
                  onOpen={openForm}
                  onResult={askResult}
                  onStart={() => ask({ kind: 'start' })}
                  onAgain={again}
                  onAnswer={mustVote ? openQuestion : undefined}
                />
              )}
              {roundError && <ErrorText>{roundError}</ErrorText>}
            </>
          )
        }
      >
        <div id="message" role="status" className="text-sm text-gray-900">
          {shownMessage && <p className="pb-3">{shownMessage}</p>}
        </div>
        <h1
          ref={headingRef}
          tabIndex={-1}
          aria-describedby="message"
          className="text-2xl font-semibold wrap-anywhere text-gray-900 focus:outline-none lg:text-3xl"
        >
          {decides ? questionOf(claim, proposal) : claim.text}
        </h1>
        {!decides && (
          <>
            <p className="mt-1 text-xs text-gray-600">
              <KindBadge isWager={isWager(claim)}>
                {kindInWords(claim)}
                {claim.result && `: ${resultInWords(claim.outcomes, claim.result)}`}
              </KindBadge>{' '}
              {proposal && (
                <>
                  <ProposalBadge state={stateOf(claim, proposal)} />{' '}
                </>
              )}
              {whoSeesClaim(claim, hasOthers(claim) || claim.waiting !== null)}
              {!claim.result &&
                claim.expectedOn &&
                ` · ${t('Known by {day}', { day: formatDay(claim.expectedOn) })}`}
            </p>
            <YouHaveLeft claim={claim} onComeBack={isCopy ? undefined : () => setLeft(false)} />
            <WhereTheLogIs claim={claim} />
            {logsSeen(claim).map(({ person, groups }) => (
              <p key={person.id} className="mt-2 text-sm wrap-anywhere text-gray-900">
                {t('You see all numbers of {name} in {names}.', {
                  name: person.name,
                  names: listOf(groups.map(g => g.name)),
                })}
              </p>
            ))}
          </>
        )}
        {isCopy ? (
          <CopyNote {...copy}>{withoutConnection}</CopyNote>
        ) : (
          <OfflineNote>{withoutConnection}</OfflineNote>
        )}
        <Waiting claimId={claim.id} />
        {decides && (
          <Decision
            claim={shown}
            proposal={proposal}
            onWhole={() => {
              setQuestion(null)
              headingRef.current?.focus()
            }}
          />
        )}
        {!decides && (
          <Folds
            view={view}
            onShow={tab => {
              setMessage('')
              show(tab)
            }}
            content={content}
          />
        )}
      </Split>
      <RoundDialog asked={asked} onClose={() => setAsked(null)} onConfirm={decide} />
      <ConfirmDialog
        isOpen={askedWithdrawal !== null}
        onClose={() => setAskedWithdrawal(null)}
        onConfirm={() => askedWithdrawal && void decideVote(loaded, askedWithdrawal, 'withdraw')}
        title={t('Withdraw the proposal?')}
        message={t(
          'All answers to it are gone, and everything stays as it is. It can be proposed again.'
        )}
        confirmLabel={t('Withdraw')}
      />
      <CancelDialog
        asked={askedCancel}
        onClose={() => setAskedCancel(null)}
        onConfirm={cancelRound}
      />
    </>
  )
}

const resultName = (claim: Claim) => (claim.result ? t('Change result') : t('Resolve'))
const againName = (claim: Claim) =>
  !isWager(claim) ? t('Predict again') : claim.result ? t('Wager again') : t('Copy as a new wager')
const toWagerName = () => t('Make it a wager')

const Votes = ({ onVote }: { onVote: (action: VoteAction) => void }) => (
  <div className="flex gap-2">
    <Button wide look="primary" onClick={() => onVote('agree')}>
      {t('Agree')}
    </Button>
    <Button wide onClick={() => onVote('dispute')}>
      {t('I do not agree')}
    </Button>
  </div>
)

/** What one does next comes first: a prediction gets new numbers, a wager waits for its result. */
function Actions({
  claim,
  onOpen,
  onResult,
  onStart,
  onAgain,
  onAnswer,
}: {
  claim: Claim
  onOpen: (form: 'update' | 'bet' | 'answer' | 'propose') => void
  onResult: () => void
  onStart: () => void
  /** A new claim with the text of this one */
  onAgain: () => void
  /** Opens the question that the user has not answered yet */
  onAnswer?: () => void
}) {
  const { may, result } = claim
  const wager = isWager(claim)
  // Once there is a result, only somebody who has found a mistake needs another one
  const change = may.setResult
    ? { name: resultName(claim), run: onResult }
    : may.proposeResult
      ? { name: proposeName(claim), run: () => onOpen('propose') }
      : null
  const setResult = change && !result && (
    <Button
      wide
      look={wager && !onAnswer && !claim.waiting ? 'primary' : 'secondary'}
      onClick={change.run}
    >
      {change.name}
    </Button>
  )
  const answer = onAnswer && (
    <Button wide look="primary" onClick={onAnswer}>
      {t('Answer the question')}
    </Button>
  )
  const all = 'space-y-2 lg:flex lg:gap-2 lg:space-y-0 lg:[&_button]:w-auto'
  if (claim.waiting) {
    const missing = missingOf(claim)
    return (
      <div className={all}>
        {answer}
        {(may.answer || may.startRound) && (
          <div className="flex gap-2">
            {may.answer && (
              <Button wide onClick={() => onOpen('answer')}>
                {answerName()}
              </Button>
            )}
            {may.startRound && (
              <Button wide onClick={onStart}>
                {missing.length === 1
                  ? t('Start without {names}', { names: missing[0] })
                  : t('Start without them')}
              </Button>
            )}
          </div>
        )}
        {setResult}
      </div>
    )
  }
  const more: Action[] = [
    ...(wager && may.addEntry ? [{ name: updateName(claim), run: () => onOpen('update') }] : []),
    ...(change && result ? [change] : []),
    ...(claim.askAgain ? [{ name: againName(claim), run: onAgain }] : []),
  ]
  return (
    <div className={all}>
      {answer}
      <div className="flex gap-2">
        {!wager && may.addEntry && (
          <Button wide look="primary" onClick={() => onOpen('update')}>
            {updateName(claim)}
          </Button>
        )}
        {setResult}
        <MoreActions actions={more} />
      </div>
      {may.addRound && (
        <Button wide onClick={() => onOpen('bet')}>
          {toWagerName()}
        </Button>
      )}
    </div>
  )
}

/** For somebody who could propose something at another time: one reason for all that is missing in "Details" */
function whyNoChange(claim: Claim): string {
  const asked = whatIsAsked(claim)
  if (asked)
    return t(
      'First all have to decide {asked}: see above. After that, you can propose another text, a group or a public link.',
      { asked }
    )
  return proposalOf(claim)
    ? t(
        'While a result is proposed, nobody can change the text or who sees the wager. If you want that, do not agree, or withdraw the proposal.'
      )
    : t('At the moment, nobody can propose a change. Try again later.')
}

function Details({
  claim,
  isCopy,
  onEdit,
  onPropose,
  onReload,
  onLeave,
  onShare,
  onStopSharing,
  onPublish,
  onChangeLink,
}: {
  claim: Claim
  isCopy: boolean
  onEdit: () => void
  /** Another text, for which all have to agree */
  onPropose: () => void
  /** The claim as it is now, if it has changed */
  onReload: (claim: Claim) => void
  onLeave: () => void
  onShare: (part: Part) => void
  onStopSharing: (part: Part, group: SharedGroup) => void
  onPublish: () => void
  onChangeLink: (change: LinkChange) => void
}) {
  const [asked, setAsked] = useState(false)

  const { error, run } = useRequest()
  const isOpen = useIsOpen()
  const remove = () =>
    run(async () => {
      await asUser(call('delete', '/claims/{id}', { path: { id: claim.id } })).catch(error => {
        // Perhaps an earlier try whose answer was lost
        if (!(error instanceof ApiError && error.code === 'not_found')) throw error
      })
      dropWaitingFor(getOwner()!, claim.id)
      await forgetClaim(claim.id) // before the page of the list keeps a new one
      void preload()
      if (isOpen()) {
        redirect(pathFor('claims', import.meta.env.BASE_URL))
      }
    })
  const why = hasOthers(claim) && !isCopy && !claim.may.proposeChange && whyNoChange(claim)
  return (
    <>
      <p className="text-sm text-gray-700">{t('Saved in your account')}</p>
      <ClaimFacts claim={claim} />
      <SharedWith claim={claim} isCopy={isCopy} onShare={onShare} onStop={onStopSharing} />
      <PublicLink claim={claim} isCopy={isCopy} onMake={onPublish} onChange={onChangeLink} />
      {why && <p className="text-sm text-gray-700">{why}</p>}
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex flex-wrap gap-3">
        {claim.may.edit && <Button onClick={onEdit}>{t('Edit')}</Button>}
        {claim.may.proposeChange && <Button onClick={onPropose}>{t('Propose a change')}</Button>}
        {claim.may.copy && <CopyButton claim={claim} run={run} onReload={onReload} />}
        {claim.may.leave && <LeaveButton onLeave={onLeave} />}
        {claim.may.delete && (
          <Button onClick={() => setAsked(true)}>
            {isWager(claim) ? t('Delete wager') : t('Delete prediction')}
          </Button>
        )}
      </div>
      <ConfirmDialog
        isOpen={asked}
        onClose={() => setAsked(false)}
        onConfirm={() => void remove()}
        title={isWager(claim) ? t('Delete this wager?') : t('Delete this prediction?')}
        message={[
          isWager(claim)
            ? claim.waiting
              ? t(
                  'The claim, the numbers of everybody and who pays whom will be gone, and all links stop working.'
                )
              : t('The claim, the numbers of everybody and who pays whom will be gone.')
            : claim.copyOf === null
              ? t('The claim and all your numbers and notes for it will be gone.')
              : t('The claim and all your numbers and notes that you entered here will be gone.'),
          // A copy goes on without the claim that it was made of
          claim.logMovedTo !== null
            ? t('Your own numbers and notes stay in the copy that you have made of it.')
            : claim.copyOf !== null &&
              t(
                'What you did not enter here goes back to the wager of which this is a copy, and counts for your score there.'
              ),
          groupsSeeWithdrawal(claim),
          t('You cannot undo this.'),
        ]
          .filter(Boolean)
          .join(' ')}
        confirmLabel={t('Delete')}
      />
    </>
  )
}

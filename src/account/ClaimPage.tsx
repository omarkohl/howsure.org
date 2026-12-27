import { useEffect, useEffectEvent, useRef, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Link from '../Link'
import { navigate, redirect } from '../navigation'
import { pathFor } from '../routes'
import { getOwner } from './account'
import { asUser } from './session'
import { ApiError, call } from './api'
import { EditForm, UpdateForm } from './ClaimForms'
import AnswerForm from './AnswerForm'
import { BetForm } from './BetForm'
import CancelDialog, { type AskedCancel } from './CancelDialog'
import { amountInWords } from './bets'
import CancelProposal from './CancelProposal'
import ChangeForm from './ChangeForm'
import ChangeProposal from './ChangeProposal'
import Chart from './Chart'
import ClaimLog from './ClaimLog'
import ClaimNow from './ClaimNow'
import ClaimFacts from './ClaimFacts'
import ClaimTabs from './ClaimTabs'
import { TABS, WIDTH, type TabName } from './claimViews'
import {
  hasOthers,
  hashOfAgain,
  isWager,
  peopleOf,
  resultInWords,
  withoutServer,
  WAGERS,
  type Claim,
} from './claims'
import type { NotStarted } from './NewPage'
import { CopyNote, OfflineNote, type Copy } from './notes'
import { dropWaitingFor, withNumbers, withWaiting } from './outbox'
import { forgetClaim } from './keepCopy'
import MoreActions, { type Action } from './MoreActions'
import { LeaveButton, YouHaveLeft } from './Leaving'
import InviteForm from './InviteForm'
import KindBadge from './KindBadge'
import { mark, markName, paysInWords, transferInWords } from './payments'
import { CopyButton, WhereTheLogIs, type Copied } from './MyCopy'
import type { OnMark } from './PaymentsNow'
import { preload } from './preload'
import ProposalBadge from './ProposalBadge'
import ProposeForm from './ProposeForm'
import {
  cancelOf,
  changeOf,
  hasOtherVote,
  newsOf,
  ownVote,
  proposalOf,
  proposeName,
  proposeToCancel,
  proposeToShare,
  shareOf,
  stateOf,
  vote,
  whatIsAsked,
  type VoteAction,
} from './proposals'
import ResultPanel from './ResultPanel'
import ResultProposal from './ResultProposal'
import {
  answerName,
  comeBack,
  hasChanged,
  hasLeft,
  leave,
  listed,
  missingOf,
  orPresentState,
  request,
  whyNotLeave,
  type Joined,
  type RoundAction,
} from './roundActions'
import RoundForm from './RoundForm'
import GroupClaim from './GroupClaim'
import ShareForm, { type Part } from './ShareForm'
import ShareProposal from './ShareProposal'
import SharedWith, { type SharedGroup } from './SharedWith'
import { canShare, groupsSee, logsSeen, updateName, whoSeesClaim, youSeeIt } from './sharing'
import RoundDialog, { type AskedAction } from './RoundDialog'
import { useShortcuts } from './shortcuts'
import { Button, ErrorText, Page } from '../ui'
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
import VoteDialog, { type AskedVote } from './VoteDialog'

/** The page of an invitation, or of the claim that this is a copy of, has led here. A reload does not say it again. */
function messageOnArrival(claim: Claim): string {
  const { joined, copied, notStarted } = (window.history.state ?? {}) as Joined &
    Copied &
    NotStarted
  if (!joined && !copied && !notStarted) return ''
  window.history.replaceState(null, '', window.location.href)
  if (notStarted) return `The prediction is saved, but the wager has not started. ${notStarted}`
  if (copied) return `This is your own copy. Only ${youSeeIt(claim)}.`
  return joined === 'earlier'
    ? 'You take part already, with the numbers of your first try. What you have typed since is in this form: “Save” replaces the first numbers.'
    : `You take part.${claim.waiting ? '' : ' Everybody has answered, so the wager has started.'}`
}

const FORMS = [
  'update',
  'edit',
  'bet',
  'answer',
  'invite',
  'propose',
  'round',
  'change',
  'share',
  'show',
] as const
const VIEWS = [...TABS, ...FORMS] as const
type View = (typeof VIEWS)[number]

const isTab = (view: View): view is TabName => !isForm(view)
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
  if (view === 'round') return may.proposeRound
  if (view === 'change') return may.proposeChange
  if (view === 'share') return canShare(claim)
  if (view === 'show') return may.proposeShare
  return true
}

/** What has become of the round that waited, between two states of the page */
function newsOfRound(before: Claim, now: Claim): string | null {
  if ((before.waiting === null) === (now.waiting === null)) return null
  if (now.waiting) {
    if (!now.may.manageRound) return 'There is a new round. “Now” has more about it.'
    return now.waiting.invitations.length > 0
      ? 'The invitations are made. “Now” has a link for each person.'
      : 'The new round is proposed. The others are asked for their numbers.'
  }
  const isLater = before.waiting!.number > 1
  if (now.rounds.length > before.rounds.length) {
    return isLater ? 'The new round has started.' : 'The wager has started.'
  }
  return isLater
    ? 'The new round has not started. Earlier rounds stay as they are.'
    : 'The wager has not started. It is a prediction again.'
}

/** How often a page that waits for others looks for their answers, in ms */
const LOOK_AGAIN = 20_000

/** Until it is sent */
const WAITS = 'Saved on this device. It is sent when there is a connection.'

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
  const title = data?.text ?? (code === 'not_found' && 'Page not found')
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
      <Page title="Page not found">
        <p className="mt-2 text-gray-700">
          This page does not exist, or it is not shared with you. A wager that has not started can
          be withdrawn by whoever has made it. <Link to="claims">Go to your predictions</Link>.
        </p>
      </Page>
    )
  }
  return (
    <Page title={error ? 'This page could not be loaded' : 'Loading…'}>
      {error && (
        <div className="mt-6 space-y-3">
          <ErrorText>{error}</ErrorText>
          <Button onClick={retry}>Try again</Button>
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
  const { view, show, open, close } = useHashView(VIEWS, asked => possible(asked, claim))
  const [message, setMessageOnly] = useState(() => messageOnArrival(loaded))
  /** Why a form has closed that is not sent */
  const [refusal, setRefusal] = useState('')
  const setMessage = (text: string) => {
    setMessageOnly(text)
    setRefusal('')
  }
  const [asksResult, setAsksResult] = useState(false)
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

  // Others can start or end a round, or be the last ones to answer, while the page is open
  const ofResult = proposalOf(loaded)
  const toCancel = cancelOf(loaded)
  const toChange = changeOf(loaded)
  const toShare = shareOf(loaded)
  const proposal = ofResult ?? toCancel ?? toChange ?? toShare // never more than one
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
        if (isOpen()) redirect(pathFor('claims', import.meta.env.BASE_URL) + WAGERS)
        return
      }
      onChange(next)
      void preload()
      if (action.kind === 'renew') setMessage(`${action.invitation.label} has a new link.`)
      if (action.kind === 'uninvite') setMessage('The invitation is withdrawn.')
      if (action.kind === 'leave' && next.waiting) setMessage('You do not take part in this round.')
      headingRef.current?.focus() // the button is gone
    })
  const [askedVote, setAskedVote] = useState<AskedVote | null>(null)
  const withKey = useTryKey()
  const canVote = proposal !== undefined && !isCopy
  const decideVote = ({ claim: seen, proposal, action }: AskedVote) =>
    run(async () => {
      const sent = withKey([proposal.id, action, seen.version], key =>
        vote(seen, proposal, action, key)
      )
      const next = await orPresentState(seen, sent, onChange)
      onChange(next)
      if (hasOtherVote(next, proposal, action)) throw hasChanged('conflict')
      void preload()
      headingRef.current?.focus() // the button is gone
    })
  const askVote = (action: VoteAction) => {
    if (!proposal) return
    setMessage('')
    setAskedVote({ claim: loaded, proposal, action })
  }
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
          ? `Marked: ${paysInWords(from, to, true)} ${amount}.`
          : `Not ${markName(from).toLowerCase()} yet: ${transferInWords(amount, from, to)}.`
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
      setMessage(`${name} does not see this any more.`)
      headingRef.current?.focus() // the button is gone
    })
  const setLeft = (leaves: boolean) =>
    void run(async () => {
      setMessage('')
      onChange(await orPresentState(claim, leaves ? leave(claim) : comeBack(claim), onChange))
      setMessage(leaves ? 'You have left the wager.' : 'You are back in the wager.')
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

  const openForm = (form: (typeof FORMS)[number]) => {
    setMessage('')
    open(form)
  }
  const onSaved = (saved: Claim, formIsOpen: boolean) => {
    onChange(saved)
    if (view === 'invite') setMessage('The invitation is made. “Now” has the link.')
    else if (view === 'round') setMessage(saved.waiting ? '' : 'The new round has started.')
    else if (view !== 'bet') setMessage('Saved.')
    else if (!saved.waiting) setMessage('The wager has started.')
    if (formIsOpen) close()
  }

  /** A conflict has its own place on the page */
  const textFor = (why: 'waiting' | 'conflict') => (why === 'waiting' ? WAITS : '')
  const onNotSaved = (why: 'waiting' | 'conflict', formIsOpen: boolean) => {
    setMessage(textFor(why))
    if (formIsOpen) close()
  }
  const isSent = message === WAITS && !waiting.some(w => !w.problem)
  const shownMessage = [!isSent ? message : waiting.length > 0 ? '' : 'Saved.', refusal]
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

  const again = () => navigate(pathFor('new', import.meta.env.BASE_URL) + hashOfAgain(claim))

  const { may } = claim
  const mustVote = canVote && ownVote(claim, proposal)?.agrees === null
  const canAct = inTabs && !asksResult
  useShortcuts([
    ...(canAct && may.addEntry && !claim.waiting
      ? [{ keys: 'u', label: updateName(claim), run: () => openForm('update') }]
      : []),
    ...(canAct && may.answer
      ? [{ keys: 'u', label: answerName(claim), run: () => openForm('answer') }]
      : []),
    ...(canAct && may.setResult ? [{ keys: 'r', label: resultName(claim), run: askResult }] : []),
    ...(canAct && may.proposeResult
      ? [{ keys: 'r', label: proposeName(claim), run: () => openForm('propose') }]
      : []),
    ...(canAct && may.addRound ? [{ keys: 'w', label: TO_WAGER, run: () => openForm('bet') }] : []),
    ...(canAct && may.proposeRound
      ? [{ keys: 'w', label: NEW_ROUND, run: () => openForm('round') }]
      : []),
    ...(canAct && claim.askAgain ? [{ keys: 'a', label: againName(claim), run: again }] : []),
    ...(canAct && may.edit ? [{ keys: 'e', label: 'Edit', run: () => openForm('edit') }] : []),
  ])

  const shown = withNumbers(claim, waiting)
  const content = {
    now: (
      <ClaimNow claim={shown} onMark={isCopy ? null : markPayment}>
        {ofResult && (
          <ResultProposal claim={shown} proposal={ofResult} canAct={canVote} onAsk={askVote} />
        )}
        {toCancel && (
          <CancelProposal claim={shown} proposal={toCancel} canAct={canVote} onAsk={askVote} />
        )}
        {toChange && (
          <ChangeProposal claim={shown} proposal={toChange} canAct={canVote} onAsk={askVote} />
        )}
        {toShare && (
          <ShareProposal claim={shown} proposal={toShare} canAct={canVote} onAsk={askVote} />
        )}
        {shown.waiting && (
          <WaitingRound
            claim={shown}
            isCopy={isCopy}
            hasUnsent={waiting.some(w => w.change.kind === 'answer')}
            onInvite={() => openForm('invite')}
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
          setMessage('The entry is deleted.')
          headingRef.current?.focus() // the button is gone
        }}
        onCancel={round => {
          setMessage('')
          setAskedCancel({ claim: loaded, round })
        }}
      />
    ),
    chart: <Chart claim={shown} />,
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
      />
    ),
  }

  const form = { claim, onSaved, onNotSaved, onCancel: close }
  const withoutConnection = `What you change is sent when there is a connection.${
    claim.waiting
      ? ' But you need one to invite somebody, or to start, withdraw or leave the wager.'
      : hasOthers(claim)
        ? ' But you need one for a new round, to propose something or to answer to a proposal.'
        : claim.rounds.length > 0 && !claim.result
          ? ' But you need one for a new round.'
          : ''
  }`
  return (
    <div className="flex flex-1 flex-col">
      <div
        role="status"
        className={`mx-auto w-full px-4 text-sm text-gray-900 ${inTabs ? WIDTH : 'max-w-2xl'}`}
      >
        {shownMessage && <p className="pt-4">{shownMessage}</p>}
      </div>
      {view === 'update' ? (
        <UpdateForm {...form} />
      ) : view === 'edit' ? (
        <EditForm {...form} />
      ) : view === 'bet' ? (
        <BetForm {...form} />
      ) : view === 'answer' ? (
        <AnswerForm {...form} onReload={onChange} />
      ) : view === 'invite' ? (
        <InviteForm {...form} onReload={onChange} />
      ) : view === 'round' ? (
        <RoundForm
          {...form}
          onReload={now => {
            onChange(now)
            if (!now.may.proposeRound) setRefusal(whyNoRound(now))
          }}
        />
      ) : view === 'propose' ? (
        <ProposeForm
          {...form}
          onReload={now => {
            onChange(now)
            // This closes the form, which could have said it
            if (!now.may.proposeResult) setRefusal('What you have chosen in the form is not sent.')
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
                isWager(shared) ? `${group} sees all your numbers now.` : `${group} sees this now.`
              )
            } else void preload()
            if (formIsOpen) close()
          }}
          onReload={now => {
            onChange(now)
            if (!possible(view, now)) setRefusal('It is not shared.')
          }}
          onCancel={close}
        />
      ) : view === 'change' ? (
        <ChangeForm
          {...form}
          onReload={now => {
            onChange(now)
            if (!now.may.proposeChange) setRefusal('Your change is not sent.')
          }}
        />
      ) : (
        <>
          <div className={`mx-auto w-full flex-1 px-4 py-4 ${WIDTH}`}>
            <p className="mb-2 text-sm">
              <Link
                to="claims"
                suffix={
                  (isWager(claim) ? WAGERS : '') +
                  (hasLeft(claim) ? '#left' : claim.result ? '#finished' : '')
                }
              >
                {isWager(claim) ? 'My wagers' : 'My predictions'}
              </Link>
            </p>
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-lg font-bold wrap-anywhere text-gray-900 focus:outline-none lg:text-2xl"
            >
              {claim.text}
            </h1>
            <p className="mt-1 text-xs text-gray-600">
              <KindBadge isWager={isWager(claim)}>
                {claim.result ? 'Finished' : 'Open'} {isWager(claim) ? 'wager' : 'prediction'}
                {claim.result && `: ${resultInWords(claim.outcomes, claim.result)}`}
              </KindBadge>{' '}
              {proposal && (
                <>
                  <ProposalBadge state={stateOf(claim, proposal)} />{' '}
                </>
              )}
              · {whoSeesClaim(claim, hasOthers(claim) || claim.waiting !== null)} · Saved in your
              account
            </p>
            <YouHaveLeft claim={claim} onComeBack={isCopy ? undefined : () => setLeft(false)} />
            <WhereTheLogIs claim={claim} />
            {logsSeen(claim).map(({ person, groups }) => (
              <p key={person.id} className="mt-2 text-sm wrap-anywhere text-gray-900">
                You see all numbers of {person.name} in {listed(groups.map(g => g.name))}.
              </p>
            ))}
            {isCopy ? (
              <CopyNote {...copy}>{withoutConnection}</CopyNote>
            ) : (
              <OfflineNote>{withoutConnection}</OfflineNote>
            )}
            <Waiting claimId={claim.id} />
            <ClaimTabs
              claim={claim}
              view={view}
              onShow={tab => {
                setMessage('')
                show(tab)
              }}
              content={content}
            />
          </div>
          <div
            hidden={
              !asksResult &&
              !roundError &&
              !mustVote &&
              ![
                claim.askAgain,
                may.addEntry,
                may.setResult,
                may.proposeResult,
                may.addRound,
                may.proposeRound,
                may.answer,
              ].some(Boolean)
            }
            className="sticky bottom-0 border-t border-gray-200 bg-white"
          >
            <div className={`mx-auto p-4 ${WIDTH}`}>
              {asksResult ? (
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
                  onVote={mustVote ? askVote : undefined}
                />
              )}
              {roundError && <ErrorText>{roundError}</ErrorText>}
            </div>
          </div>
          <RoundDialog asked={asked} onClose={() => setAsked(null)} onConfirm={decide} />
          <VoteDialog asked={askedVote} onClose={() => setAskedVote(null)} onConfirm={decideVote} />
          <CancelDialog
            asked={askedCancel}
            onClose={() => setAskedCancel(null)}
            onConfirm={cancelRound}
          />
        </>
      )}
    </div>
  )
}

const resultName = (claim: Claim) => (claim.result ? 'Change result' : 'Resolve')
const againName = (claim: Claim) =>
  !isWager(claim) ? 'Predict again' : claim.result ? 'Bet again' : 'Copy as a new wager'
const TO_WAGER = 'Make it a wager'
const NEW_ROUND = 'New round'

/** After somebody was faster than the user, whose form for a new round is closed now */
function whyNoRound(now: Claim): string {
  if (!now.waiting || !now.may.answer) return 'Your new round is not sent.'
  return `There is a round that waits already, so yours is not sent. The numbers that you have typed are in “${answerName(now)}”.`
}

/** What one does next comes first: a prediction gets new numbers, a wager waits for its result. */
function Actions({
  claim,
  onOpen,
  onResult,
  onStart,
  onAgain,
  onVote,
}: {
  claim: Claim
  onOpen: (form: 'update' | 'bet' | 'round' | 'answer' | 'propose') => void
  onResult: () => void
  onStart: () => void
  /** A new claim with the text of this one */
  onAgain: () => void
  /** Only if the user has not voted yet */
  onVote?: (action: VoteAction) => void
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
      look={wager && !onVote && !claim.waiting ? 'primary' : 'secondary'}
      onClick={change.run}
    >
      {change.name}
    </Button>
  )
  const votes = onVote && (
    <div className="flex gap-2">
      <Button wide look="primary" onClick={() => onVote('agree')}>
        Agree
      </Button>
      <Button wide onClick={() => onVote('dispute')}>
        I do not agree
      </Button>
    </div>
  )
  const all = 'space-y-2 lg:flex lg:gap-2 lg:space-y-0 lg:[&_button]:w-auto'
  if (claim.waiting) {
    const missing = missingOf(claim)
    return (
      <div className={all}>
        {votes}
        {(may.answer || may.startRound) && (
          <div className="flex gap-2">
            {may.answer && (
              <Button
                wide
                look={missing.includes('you') && !votes ? 'primary' : 'secondary'}
                onClick={() => onOpen('answer')}
              >
                {answerName(claim)}
              </Button>
            )}
            {may.startRound && (
              <Button wide onClick={onStart}>
                Start without {missing.length === 1 ? missing[0] : 'them'}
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
    ...(may.proposeRound ? [{ name: NEW_ROUND, run: () => onOpen('round') }] : []),
    ...(change && result ? [change] : []),
    ...(claim.askAgain ? [{ name: againName(claim), run: onAgain }] : []),
  ]
  return (
    <div className={all}>
      {votes}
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
          {TO_WAGER}
        </Button>
      )}
    </div>
  )
}

/** For somebody who could propose a change at another time */
function whyNoChange(claim: Claim): string {
  if (changeOf(claim)) return 'It is proposed to change the text: see “Now”.'
  const asked = whatIsAsked(claim)
  if (asked)
    return `First all have to decide ${asked}. After that, you can propose to change the text.`
  return proposalOf(claim)
    ? 'While a result is proposed, nobody can change the text. If you want that, do not agree, or withdraw the proposal.'
    : // Somebody who joins with a later round does not see what is proposed for an earlier one
      'At the moment, nobody can propose a change. Try again later.'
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
}) {
  const kind = isWager(claim) ? 'wager' : 'prediction'
  const [asked, setAsked] = useState(false)
  const see = groupsSee(claim)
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
        redirect(pathFor('claims', import.meta.env.BASE_URL) + (isWager(claim) ? WAGERS : ''))
      }
    })
  const why = hasOthers(claim) && !isCopy && !claim.may.proposeChange && whyNoChange(claim)
  const canLeaveLater =
    hasOthers(claim) &&
    claim.rounds.some(r =>
      r.participants.some(p => peopleOf(claim).find(q => q.id === p.participant)!.isYou)
    ) &&
    !isCopy &&
    !claim.may.leave &&
    !hasLeft(claim)
  return (
    <>
      <ClaimFacts claim={claim} />
      <SharedWith claim={claim} isCopy={isCopy} onShare={onShare} onStop={onStopSharing} />
      {why && <p className="text-sm text-gray-700">{why}</p>}
      {canLeaveLater && <p className="text-sm text-gray-700">{whyNotLeave(claim)}</p>}
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex flex-wrap gap-3">
        {claim.may.edit && <Button onClick={onEdit}>Edit</Button>}
        {claim.may.proposeChange && <Button onClick={onPropose}>Propose a change</Button>}
        {claim.may.copy && <CopyButton claim={claim} run={run} onReload={onReload} />}
        {claim.may.leave && <LeaveButton claim={claim} onLeave={onLeave} />}
        {claim.may.delete && <Button onClick={() => setAsked(true)}>Delete {kind}</Button>}
      </div>
      <ConfirmDialog
        isOpen={asked}
        onClose={() => setAsked(false)}
        onConfirm={() => void remove()}
        title={`Delete this ${kind}?`}
        message={[
          isWager(claim)
            ? `The claim, the numbers of everybody and who pays whom will be gone${claim.waiting ? ', and all links stop working' : ''}.`
            : `The claim and all your numbers and notes ${claim.copyOf === null ? 'for it' : 'that you entered here'} will be gone.`,
          // A copy goes on without the claim that it was made of
          claim.logMovedTo !== null
            ? 'Your own numbers and notes stay in the copy that you have made of it.'
            : claim.copyOf !== null &&
              'What you did not enter here goes back to the wager of which this is a copy, and counts for your score there.',
          see && `${see} that you have withdrawn a prediction.`,
          'You cannot undo this.',
        ]
          .filter(Boolean)
          .join(' ')}
        confirmLabel="Delete"
      />
    </>
  )
}

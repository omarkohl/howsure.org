import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react'
import { useEffect, useEffectEvent, useId, useRef, useState, type ReactNode } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Link from '../Link'
import { redirect } from '../navigation'
import { pathFor } from '../routes'
import { getOwner } from './account'
import { asUser } from './session'
import { ApiError, call } from './api'
import { EditForm, UpdateForm } from './ClaimForms'
import { BetForm } from './BetForm'
import Chart from './Chart'
import ClaimLog from './ClaimLog'
import ClaimNow from './ClaimNow'
import {
  formatDay,
  inTimes,
  isWager,
  resultInWords,
  withoutServer,
  WAGERS,
  type Claim,
} from './claims'
import { CopyNote, OfflineNote, type Copy } from './notes'
import { dropWaitingFor, withNumbers, withWaiting } from './outbox'
import { forgetClaim } from './keepCopy'
import KindBadge from './KindBadge'
import { preload } from './preload'
import ResultPanel from './ResultPanel'
import { useShortcuts } from './shortcuts'
import { Button, ErrorText, Page } from './ui'
import { useHashView } from './useHashView'
import { useLoad } from './useLoad'
import { useIsOpen } from './useIsOpen'
import { useWaiting } from './useWaiting'
import Waiting from './Waiting'
import { useFitsColumns } from './useMinWidth'
import { useRequest } from './useRequest'

const TABS = ['now', 'log', 'chart', 'details'] as const
const VIEW_NAMES = { now: 'Now', log: 'Log', chart: 'Chart', details: 'Details' }
const FORMS = ['update', 'edit', 'bet'] as const
const VIEWS = [...TABS, ...FORMS] as const
type View = (typeof VIEWS)[number]

const isTab = (view: View): view is (typeof TABS)[number] => !isForm(view)
const isForm = (view: View) => (FORMS as readonly View[]).includes(view)

/** The address can be older than the claim. */
function possible(view: View, { may }: Claim): boolean {
  if (view === 'update') return may.addEntry
  if (view === 'bet') return may.addRound
  if (view === 'edit') return may.edit
  return true
}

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
  const { data, setData, copiedAt, busy, error, code, retry } = useLoad(
    '/claims/{id}',
    { path: { id } },
    !isWriting
  )
  const title = data?.text ?? (code === 'not_found' && 'Page not found')
  useEffect(() => {
    if (!title) return
    document.title = `${title} – HowSure Tools`
    // The next user must not read it
    return () => {
      document.title = 'HowSure Tools'
    }
  }, [title])

  const isThere = data !== null || error !== null
  const arrived = useEffectEvent(onLoaded)
  useEffect(() => {
    if (isThere) arrived()
  }, [isThere])

  if (data) {
    const copy = { copiedAt, busy, retry }
    return <ClaimView claim={data} copy={copy} onChange={setData} onWriting={setIsWriting} />
  }
  if (code === 'not_found') {
    return (
      <Page title="Page not found">
        <p className="mt-2 text-gray-700">
          This page does not exist, or it is not shared with you.{' '}
          <Link to="claims">Go to your predictions</Link>.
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
  onChange,
  onWriting,
}: {
  claim: Claim
  copy: Copy
  onChange: (claim: Claim) => void
  onWriting: (isWriting: boolean) => void
}) {
  const waiting = useWaiting(loaded.id)
  const isCopy = copy.copiedAt !== null
  const claim = withWaiting(isCopy ? withoutServer(loaded) : loaded, waiting)
  const { view, show, open, close } = useHashView(VIEWS, asked => possible(asked, claim))
  const [message, setMessage] = useState('')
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

  const openForm = (form: (typeof FORMS)[number]) => {
    setMessage('')
    open(form)
  }
  const onSaved = (saved: Claim, formIsOpen: boolean) => {
    onChange(saved)
    setMessage(view === 'bet' ? 'The wager has started.' : 'Saved.')
    if (formIsOpen) close()
  }

  /** A conflict has its own place on the page */
  const textFor = (why: 'waiting' | 'conflict') => (why === 'waiting' ? WAITS : '')
  const onNotSaved = (why: 'waiting' | 'conflict', formIsOpen: boolean) => {
    setMessage(textFor(why))
    if (formIsOpen) close()
  }
  const isSent = message === WAITS && !waiting.some(w => !w.problem)
  const shownMessage = !isSent ? message : waiting.length > 0 ? '' : 'Saved.'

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
  const canAct = inTabs && !asksResult
  useShortcuts([
    ...(canAct && may.addEntry
      ? [{ keys: 'u', label: updateName(claim), run: () => openForm('update') }]
      : []),
    ...(canAct && may.setResult ? [{ keys: 'r', label: resultName(claim), run: askResult }] : []),
    ...(canAct && may.addRound ? [{ keys: 'w', label: TO_WAGER, run: () => openForm('bet') }] : []),
    ...(canAct && may.edit ? [{ keys: 'e', label: 'Edit', run: () => openForm('edit') }] : []),
  ])

  const fitsColumns = useFitsColumns()
  const width = 'max-w-2xl lg:max-w-6xl lg:px-8'
  const logName = isWager(claim) ? 'Rounds' : VIEW_NAMES.log
  const shown = withNumbers(claim, waiting)
  const content = {
    now: <ClaimNow claim={shown} />,
    log: (
      <ClaimLog
        claim={shown}
        onDeleted={next => {
          onChange(next)
          setMessage('The entry is deleted.')
          headingRef.current?.focus() // the button is gone
        }}
      />
    ),
    chart: <Chart claim={shown} />,
    details: <Details claim={claim} onEdit={() => openForm('edit')} />,
  }

  const form = { claim, onSaved, onNotSaved, onCancel: close }
  return (
    <div className="flex flex-1 flex-col">
      <div
        role="status"
        className={`mx-auto w-full px-4 text-sm text-gray-900 ${inTabs ? width : 'max-w-2xl'}`}
      >
        {shownMessage && <p className="pt-4">{shownMessage}</p>}
      </div>
      {view === 'update' ? (
        <UpdateForm {...form} />
      ) : view === 'edit' ? (
        <EditForm {...form} />
      ) : view === 'bet' ? (
        <BetForm {...form} />
      ) : (
        <>
          <div className={`mx-auto w-full flex-1 px-4 py-4 ${width}`}>
            <p className="mb-2 text-sm">
              <Link
                to="claims"
                suffix={(isWager(claim) ? WAGERS : '') + (claim.result ? '#finished' : '')}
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
              · Only you see it · Saved in your account
            </p>
            {isCopy ? (
              <CopyNote {...copy}>What you change is sent when there is a connection.</CopyNote>
            ) : (
              <OfflineNote>What you change is sent when there is a connection.</OfflineNote>
            )}
            <Waiting claimId={claim.id} />
            {fitsColumns ? (
              <div className="mt-6 grid grid-cols-2 gap-x-12">
                <div className="min-w-0 space-y-8">
                  <Area title={VIEW_NAMES.now}>{content.now}</Area>
                  <Area title={VIEW_NAMES.details}>{content.details}</Area>
                </div>
                <div className="min-w-0 space-y-8">
                  <Area title={VIEW_NAMES.chart}>{content.chart}</Area>
                  <Area title={logName}>{content.log}</Area>
                </div>
              </div>
            ) : (
              <TabGroup
                selectedIndex={TABS.indexOf(view)}
                onChange={i => {
                  setMessage('')
                  show(TABS[i])
                }}
              >
                <TabList aria-label="Views" className="mt-2 flex border-b border-gray-200">
                  {TABS.map(tab => (
                    <Tab
                      key={tab}
                      className="min-h-11 flex-1 border-b-2 border-transparent text-sm text-gray-600 focus:outline-none data-[focus]:ring-2 data-[focus]:ring-blue-500 data-[selected]:border-blue-600 data-[selected]:font-semibold data-[selected]:text-gray-900"
                    >
                      {tab === 'log' ? logName : VIEW_NAMES[tab]}
                    </Tab>
                  ))}
                </TabList>
                <TabPanels className="py-4">
                  {TABS.map(tab => (
                    <Panel key={tab}>{content[tab]}</Panel>
                  ))}
                </TabPanels>
              </TabGroup>
            )}
          </div>
          <div
            hidden={!asksResult && !may.addEntry && !may.setResult && !may.addRound}
            className="sticky bottom-0 border-t border-gray-200 bg-white"
          >
            <div className={`mx-auto p-4 ${width}`}>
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
                <Actions claim={claim} onOpen={openForm} onResult={askResult} />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

const updateName = (claim: Claim) => (isWager(claim) ? 'Add a private entry' : 'Update my numbers')
const resultName = (claim: Claim) => (claim.result ? 'Change result' : 'Set result')
const TO_WAGER = 'Make it a wager'

/** What one does next comes first: a prediction gets new numbers, a wager waits for its result. */
function Actions({
  claim,
  onOpen,
  onResult,
}: {
  claim: Claim
  onOpen: (form: 'update' | 'bet') => void
  onResult: () => void
}) {
  const { may, result } = claim
  const wager = isWager(claim)
  const setResult = may.setResult && (
    <Button wide look={wager && !result ? 'primary' : 'secondary'} onClick={onResult}>
      {resultName(claim)}
    </Button>
  )
  return (
    <div className="space-y-2 lg:flex lg:gap-2 lg:space-y-0 lg:[&_button]:w-auto">
      <div className="flex gap-2">
        {wager && setResult}
        {may.addEntry && (
          <Button wide look={wager ? 'secondary' : 'primary'} onClick={() => onOpen('update')}>
            {updateName(claim)}
          </Button>
        )}
        {!wager && setResult}
      </div>
      {may.addRound && (
        <Button wide onClick={() => onOpen('bet')}>
          {TO_WAGER}
        </Button>
      )}
    </div>
  )
}

/** A part of the page, where all of them fit. */
function Area({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="space-y-4">
      <h2 id={id} className="border-b border-gray-200 pb-2 text-sm font-semibold text-gray-900">
        {title}
      </h2>
      {children}
    </section>
  )
}

function Panel({ children }: { children: ReactNode }) {
  return (
    <TabPanel className="space-y-4 rounded-md focus:outline-none data-[focus]:ring-2 data-[focus]:ring-blue-500">
      {children}
    </TabPanel>
  )
}

function Details({ claim, onEdit }: { claim: Claim; onEdit: () => void }) {
  const kind = isWager(claim) ? 'wager' : 'prediction'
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
        redirect(pathFor('claims', import.meta.env.BASE_URL) + (isWager(claim) ? WAGERS : ''))
      }
    })
  const rows = [
    ['Details', claim.details || 'None'],
    ['Outcomes', claim.outcomes.map(o => o.label).join(', ')],
    ['Result expected on', claim.expectedOn ? formatDay(claim.expectedOn) : 'Not set'],
    [
      'Created',
      inTimes(
        claim.createdAt,
        claim.entries[0]?.createdAt === claim.createdAt ? claim.entries[0].madeAt : null
      ),
    ],
    ...(claim.editedAt === null
      ? []
      : [['Last edited', inTimes(claim.editedAt, claim.editedMadeAt)]]),
  ]
  return (
    <>
      <dl className="space-y-3 text-sm text-gray-900">
        {rows.map(([name, value]) => (
          <div key={name}>
            <dt className="text-gray-600">{name}</dt>
            <dd className="wrap-anywhere whitespace-pre-wrap">{value}</dd>
          </div>
        ))}
      </dl>
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex flex-wrap gap-3">
        {claim.may.edit && <Button onClick={onEdit}>Edit</Button>}
        {claim.may.delete && <Button onClick={() => setAsked(true)}>Delete {kind}</Button>}
      </div>
      <ConfirmDialog
        isOpen={asked}
        onClose={() => setAsked(false)}
        onConfirm={() => void remove()}
        title={`Delete this ${kind}?`}
        message={
          isWager(claim)
            ? 'The claim, the numbers of everybody and who pays whom will be gone. You cannot undo this.'
            : 'The claim and all your numbers and notes for it will be gone. You cannot undo this.'
        }
        confirmLabel="Delete"
      />
    </>
  )
}

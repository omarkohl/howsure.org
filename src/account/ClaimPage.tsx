import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react'
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Link from '../Link'
import { redirect } from '../navigation'
import { pathFor } from '../routes'
import { getOwner } from './account'
import { asUser } from './session'
import { ApiError, call } from './api'
import { dropClaim } from './copies'
import { EditForm, UpdateForm } from './ClaimForms'
import { BetForm, WhoDisagrees } from './BetForm'
import Chart from './Chart'
import ClaimLog from './ClaimLog'
import ClaimNow from './ClaimNow'
import {
  formatDay,
  formatTime,
  isWager,
  readOnly,
  resultInWords,
  WAGERS,
  type Claim,
} from './claims'
import { CopyNote, OfflineNote, type Copy } from './notes'
import ResultPanel from './ResultPanel'
import { Button, ErrorText, Page } from './ui'
import { useHashView } from './useHashView'
import { useLoad } from './useLoad'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'

const TABS = ['now', 'log', 'chart', 'details'] as const
const TAB_NAMES = { now: 'Now', log: 'Log', chart: 'Chart', details: 'Details' }
const FORMS = ['update', 'edit', 'who', 'bet'] as const
const VIEWS = [...TABS, ...FORMS] as const
type View = (typeof VIEWS)[number]

const isTab = (view: View): view is (typeof TABS)[number] => !isForm(view)
const isForm = (view: View) => (FORMS as readonly View[]).includes(view)

/** The address can be older than the claim. */
function possible(view: View, { may }: Claim): boolean {
  if (view === 'update') return may.addEntry
  if (view === 'who' || view === 'bet') return may.addRound
  return true
}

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
  const { view, show, open, close } = useHashView(VIEWS, asked => possible(asked, loaded))
  const [message, setMessage] = useState('')
  const [asksResult, setAsksResult] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  const inTabs = isTab(view)
  const isCopy = copy.copiedAt !== null
  // A form stays, for example after a reload, and says itself that it cannot be saved now
  const claim = isCopy && inTabs ? readOnly(loaded) : loaded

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

  const onOutdated = (present: Claim, error: ApiError) => {
    onChange(present)
    // An open form says it itself
    if (possible(view, present)) return
    setMessage(
      error.code === 'has_round'
        ? 'The wager had started already, perhaps with your first try. Its numbers can differ from the ones that you have just typed.'
        : `Nothing was saved. ${error.message}`
    )
  }

  const closeResult = (text: string) => {
    setMessage(text)
    setAsksResult(false)
    headingRef.current?.focus() // the button is gone
  }

  const form = { claim, onSaved, onOutdated, onCancel: close }
  return (
    <div className="flex flex-1 flex-col">
      <div role="status" className="mx-auto w-full max-w-2xl px-4 text-sm text-gray-900">
        {message && <p className="pt-4">{message}</p>}
      </div>
      {view === 'update' ? (
        <UpdateForm {...form} />
      ) : view === 'edit' ? (
        <EditForm {...form} />
      ) : view === 'who' ? (
        <WhoDisagrees claim={claim} onBet={() => openForm('bet')} onSkip={() => show('now')} />
      ) : view === 'bet' ? (
        <BetForm {...form} />
      ) : (
        <>
          <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-4">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-lg font-bold wrap-anywhere text-gray-900 focus:outline-none"
            >
              {claim.text}
            </h1>
            <p className="mt-1 text-xs text-gray-600">
              <span className="rounded bg-gray-200 box-decoration-clone px-1.5 py-0.5 font-medium wrap-anywhere text-gray-900">
                {claim.result
                  ? `Finished: ${resultInWords(claim.outcomes, claim.result)}`
                  : isWager(claim)
                    ? 'Open wager'
                    : 'Open prediction'}
              </span>{' '}
              · Only you see it · Saved in your account
            </p>
            {isCopy ? (
              <CopyNote {...copy}>You can read it, but not change it.</CopyNote>
            ) : (
              <OfflineNote>Nothing can be saved now.</OfflineNote>
            )}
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
                    {tab === 'log' && isWager(claim) ? 'Rounds' : TAB_NAMES[tab]}
                  </Tab>
                ))}
              </TabList>
              <TabPanels className="py-4">
                <Panel>
                  <ClaimNow claim={claim} />
                </Panel>
                <Panel>
                  <ClaimLog
                    claim={claim}
                    onDeleted={next => {
                      onChange(next)
                      setMessage('The entry is deleted.')
                      headingRef.current?.focus() // the button is gone
                    }}
                  />
                </Panel>
                <Panel>
                  <Chart claim={claim} />
                </Panel>
                <Panel>
                  <Details claim={claim} onEdit={() => openForm('edit')} />
                </Panel>
              </TabPanels>
            </TabGroup>
          </div>
          <div hidden={isCopy} className="sticky bottom-0 border-t border-gray-200 bg-white">
            <div className="mx-auto max-w-2xl p-4">
              {asksResult ? (
                <ResultPanel
                  claim={claim}
                  onSaved={(saved, text) => {
                    onChange(saved)
                    closeResult(text)
                  }}
                  onCancel={() => closeResult('')}
                />
              ) : (
                <Actions
                  claim={claim}
                  onOpen={openForm}
                  onResult={() => {
                    setMessage('')
                    setAsksResult(true)
                  }}
                />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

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
      {result ? 'Change result' : 'Set result'}
    </Button>
  )
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {wager && setResult}
        {may.addEntry && (
          <Button wide look={wager ? 'secondary' : 'primary'} onClick={() => onOpen('update')}>
            {wager ? 'Add a private entry' : 'Update my numbers'}
          </Button>
        )}
        {!wager && setResult}
      </div>
      {may.addRound && (
        <Button wide onClick={() => onOpen('bet')}>
          Offer as a wager
        </Button>
      )}
    </div>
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
      await dropClaim(getOwner()!, claim.id) // before the page of the list keeps a new one
      if (isOpen()) {
        redirect(pathFor('claims', import.meta.env.BASE_URL) + (isWager(claim) ? WAGERS : ''))
      }
    })
  const rows = [
    ['Details', claim.details || 'None'],
    ['Outcomes', claim.outcomes.map(o => o.label).join(', ')],
    ['Result expected on', claim.expectedOn ? formatDay(claim.expectedOn) : 'Not set'],
    ['Created', formatTime(claim.createdAt)],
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

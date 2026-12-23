import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react'
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Link from '../Link'
import { redirect } from '../navigation'
import { pathFor } from '../routes'
import { asUser } from './session'
import { ApiError, call } from './api'
import { EditForm, UpdateForm } from './ClaimForms'
import Chart from './Chart'
import { Name, Numbers } from './claimParts'
import {
  countsFor,
  formatDay,
  formatTime,
  inWords,
  lastEntryOf,
  peopleOf,
  resultInWords,
  type Claim,
  type Entry,
} from './claims'
import ResultPanel from './ResultPanel'
import { blindGuess, comparedToGuess, formatScore } from './score'
import { Button, ErrorText, Page } from './ui'
import { useHashView } from './useHashView'
import { useLoad } from './useLoad'
import { useRequest } from './useRequest'

const TABS = ['now', 'log', 'chart', 'details'] as const
const TAB_NAMES = { now: 'Now', log: 'Log', chart: 'Chart', details: 'Details' }
const VIEWS = [...TABS, 'update', 'edit'] as const

export default function ClaimPage({
  id,
  onLoaded,
}: {
  id: string
  /** The heading is the final one now */
  onLoaded: () => void
}) {
  const { data, setData, error, code, retry } = useLoad(() =>
    call('get', '/claims/{id}', { path: { id } })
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

  const loaded = data !== null || error !== null
  const arrived = useEffectEvent(onLoaded)
  useEffect(() => {
    if (loaded) arrived()
  }, [loaded])

  if (data) return <ClaimView claim={data} onChange={setData} />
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

function ClaimView({ claim, onChange }: { claim: Claim; onChange: (claim: Claim) => void }) {
  const { view, show, open, close } = useHashView(
    VIEWS,
    asked => asked !== 'update' || claim.may.addEntry
  )
  const [message, setMessage] = useState('')
  const [asksResult, setAsksResult] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Back from a form, whose buttons are gone
  const isForm = view === 'update' || view === 'edit'
  const wasForm = useRef(isForm)
  useEffect(() => {
    if (wasForm.current && !isForm) headingRef.current?.focus()
    wasForm.current = isForm
  }, [isForm])

  const openForm = (form: 'update' | 'edit') => {
    setMessage('')
    open(form)
  }
  const onSaved = (saved: Claim) => {
    onChange(saved)
    setMessage('Saved.')
    close()
  }

  const closeResult = (text: string) => {
    setMessage(text)
    setAsksResult(false)
    headingRef.current?.focus() // the button is gone
  }

  return (
    <div className="flex flex-1 flex-col">
      <div role="status" className="mx-auto w-full max-w-2xl px-4 text-sm text-gray-900">
        {message && <p className="pt-4">{message}</p>}
      </div>
      {view === 'update' ? (
        <UpdateForm claim={claim} onSaved={onSaved} onCancel={close} />
      ) : view === 'edit' ? (
        <EditForm claim={claim} onSaved={onSaved} onCancel={close} />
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
              <span className="rounded bg-gray-200 px-1.5 py-0.5 font-medium text-gray-900">
                {claim.result
                  ? `Finished: ${resultInWords(claim.outcomes, claim.result)}`
                  : 'Open prediction'}
              </span>{' '}
              · Only you see it · Saved in your account
            </p>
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
                    {TAB_NAMES[tab]}
                  </Tab>
                ))}
              </TabList>
              <TabPanels className="py-4">
                <Panel>
                  <Now claim={claim} />
                </Panel>
                <Panel>
                  <Log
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
          <div className="sticky bottom-0 border-t border-gray-200 bg-white">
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
                <div className="flex gap-2">
                  {claim.may.addEntry && (
                    <Button look="primary" wide onClick={() => openForm('update')}>
                      Update my numbers
                    </Button>
                  )}
                  {claim.may.setResult && (
                    <Button
                      wide
                      onClick={() => {
                        setMessage('')
                        setAsksResult(true)
                      }}
                    >
                      {claim.result ? 'Change result' : 'Set result'}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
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

const CARD = 'rounded-lg border border-gray-200 bg-white p-3'
const NOTE = 'mt-1 text-sm wrap-anywhere whitespace-pre-wrap text-gray-700'

/** What happened, and how good the user's numbers were. */
function ResultCard({ claim, result }: { claim: Claim; result: NonNullable<Claim['result']> }) {
  return (
    <section aria-label="Result" className={`${CARD} space-y-1 text-sm text-gray-700`}>
      <p>Result</p>
      <p className="text-2xl font-semibold wrap-anywhere text-gray-900 first-letter:uppercase">
        {resultInWords(claim.outcomes, result)}
      </p>
      <p>Known since {formatDay(result.knownOn)}</p>
      {claim.score !== null ? (
        <>
          <p className="pt-2 text-gray-900">
            Your score: <strong>{formatScore(claim.score)}</strong>.{' '}
            {comparedToGuess(claim.score, blindGuess(claim.outcomes.length))}
          </p>
          <p>
            0 is perfect, 2 is the worst. Each of your numbers counts for as long as you kept it.{' '}
            <Link to="stats">Statistics</Link>
          </p>
        </>
      ) : (
        <p className="pt-2">
          {result.outcome === null
            ? 'Without a valid result there is no score.'
            : 'There is no score: the result was known before your first number.'}
        </p>
      )}
    </section>
  )
}

function TooLate({ claim, entry }: { claim: Claim; entry: Entry }) {
  if (countsFor(claim, entry)) return null
  return <p className="mt-1 text-sm text-gray-700">Does not count: the result was known already.</p>
}

/** The last numbers of everybody. */
function Now({ claim }: { claim: Claim }) {
  return (
    <>
      {claim.result && <ResultCard claim={claim} result={claim.result} />}
      <Latest claim={claim} />
    </>
  )
}

function Latest({ claim }: { claim: Claim }) {
  return (
    <ul className="space-y-3">
      {peopleOf(claim).map(person => {
        const entry = lastEntryOf(claim, person.id)
        return (
          entry && (
            <li key={person.id} className={CARD}>
              <p className="text-sm text-gray-700">
                <Name person={person} />
              </p>
              <Numbers claim={claim} probabilities={entry.probabilities} color={person.color} />
              {entry.note && <p className={NOTE}>{entry.note}</p>}
              <TooLate claim={claim} entry={entry} />
            </li>
          )
        )
      })}
    </ul>
  )
}

/** All entries, the newest first. */
function Log({ claim, onDeleted }: { claim: Claim; onDeleted: (claim: Claim) => void }) {
  const [asked, setAsked] = useState<Entry | null>(null)
  const { error, run } = useRequest()
  const remove = (entry: Entry) =>
    run(async () => {
      const path = { id: claim.id, entry: entry.id }
      onDeleted(await asUser(call('delete', '/claims/{id}/entries/{entry}', { path })))
    })
  return (
    <>
      {error && <ErrorText>{error}</ErrorText>}
      <ol reversed className="space-y-3">
        {[...claim.entries].reverse().map(entry => (
          <li key={entry.id} className={CARD}>
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-gray-600">{formatTime(entry.createdAt)}</p>
              {entry.mayDelete && (
                <Button
                  look="quiet"
                  name={`Delete the entry of ${formatTime(entry.createdAt)}`}
                  onClick={() => setAsked(entry)}
                >
                  Delete
                </Button>
              )}
            </div>
            <p className="text-sm font-semibold wrap-anywhere text-gray-900">
              {inWords(claim.outcomes, entry.probabilities)}
            </p>
            {entry.note && <p className={NOTE}>{entry.note}</p>}
            <TooLate claim={claim} entry={entry} />
          </li>
        ))}
      </ol>
      <ConfirmDialog
        isOpen={asked !== null}
        onClose={() => setAsked(null)}
        onConfirm={() => asked && remove(asked)}
        title="Delete this entry?"
        message={
          asked
            ? `“${inWords(claim.outcomes, asked.probabilities)}” of ${formatTime(asked.createdAt)} will be gone. You cannot undo this.${claim.score !== null && countsFor(claim, asked) ? ' Your score changes with it.' : ''}`
            : ''
        }
        confirmLabel="Delete"
      />
    </>
  )
}

function Details({ claim, onEdit }: { claim: Claim; onEdit: () => void }) {
  const [asked, setAsked] = useState(false)
  const { error, run } = useRequest()
  const remove = () =>
    run(async () => {
      await asUser(call('delete', '/claims/{id}', { path: { id: claim.id } })).catch(error => {
        // Perhaps an earlier try whose answer was lost
        if (!(error instanceof ApiError && error.code === 'not_found')) throw error
      })
      redirect(pathFor('claims', import.meta.env.BASE_URL))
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
        {claim.may.delete && <Button onClick={() => setAsked(true)}>Delete prediction</Button>}
      </div>
      <ConfirmDialog
        isOpen={asked}
        onClose={() => setAsked(false)}
        onConfirm={() => void remove()}
        title="Delete this prediction?"
        message="The claim and all your numbers and notes for it will be gone. You cannot undo this."
        confirmLabel="Delete"
      />
    </>
  )
}

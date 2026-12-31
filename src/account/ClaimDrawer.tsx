import { XMarkIcon } from '@heroicons/react/24/outline'
import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent as KeyEvent } from 'react'
import { createPortal } from 'react-dom'
import { t } from '../i18n'
import Link from '../Link'
import { ErrorText, IconButton } from '../ui'
import ClaimActions from './ClaimActions'
import ClaimNow from './ClaimNow'
import type { Row } from './claimQuery'
import { goToStep, hasActions } from './claimSteps'
import { formatDay, withoutServer, type Claim } from './claims'
import KindLine from './KindLine'
import { WhoSeesIt } from './SeenBy'
import { fitted, keepDrawerWidth, LEAST, mostOf } from './drawerWidth'
import { CopyNote } from './notes'
import { withWaiting } from './outbox'
import { ownVote } from './proposals'
import { useLoad } from './useLoad'
import { useWaiting } from './useWaiting'

/** Whoever goes through the rows with a key held down does not load all of them */
const REST = 200

/**
 * What a row of the table is about, beside the table. It is no dialog: the focus stays in the table, so that the keys go
 * on through the rows. The buttons are those of the page of the claim, and lead there: forms and questions need its room.
 */
export default function ClaimDrawer({
  row,
  width,
  onWidth,
  onClose,
}: {
  row: Row
  /** In px */
  width: number
  onWidth: (width: number) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  // Below what scrolls
  const [foot, setFoot] = useState<HTMLElement | null>(null)
  const [rested, setRested] = useState<string | null>(null)
  useEffect(() => {
    ref.current!.scrollTop = 0
    const timer = setTimeout(() => setRested(row.id), REST)
    return () => clearTimeout(timer)
  }, [row.id])
  // Not a shortcut, which one has to turn on
  const onEscape = useEffectEvent((event: KeyboardEvent) => {
    const isElsewhere =
      document.querySelector('[role=dialog]') || event.target instanceof HTMLInputElement
    if (event.key === 'Escape' && !event.defaultPrevented && !isElsewhere) onClose()
  })
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onEscape(event)
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [])
  return (
    <aside
      aria-label={t('Details beside the table')}
      style={{ width }}
      className="fixed inset-y-0 right-0 z-20 flex flex-col border-l border-gray-300 bg-white shadow-2xl"
    >
      <Edge width={width} onChange={onWidth} />
      <div ref={ref} className="min-h-0 flex-1 overflow-y-auto px-6 pt-4 pb-8">
        <div className="flex items-center justify-between gap-4">
          <Link to="claims" suffix={`/${row.id}`}>
            {t('Open the page')}
          </Link>
          <IconButton name={t('Close the details')} onClick={onClose}>
            <XMarkIcon aria-hidden="true" className="size-6" />
          </IconButton>
        </div>
        <div role="status">
          <h2 className="mt-2 text-xl font-semibold wrap-anywhere text-gray-900">{row.text}</h2>
        </div>
        {rested === row.id ? (
          <Content key={row.id} id={row.id} foot={foot} />
        ) : (
          <p className="mt-4 text-gray-600">{t('Loading…')}</p>
        )}
      </div>
      <div ref={setFoot} />
    </aside>
  )
}

/** With the arrow keys, in px */
const STEP = 32

/** The left edge, which one can drag, or move with the arrow keys. */
function Edge({ width, onChange }: { width: number; onChange: (width: number) => void }) {
  const screen = window.innerWidth
  const onKeyDown = (event: KeyEvent) => {
    const step = { ArrowLeft: STEP, ArrowRight: -STEP }[event.key]
    if (!step) return
    event.preventDefault()
    const next = fitted(width + step, screen)
    onChange(next)
    keepDrawerWidth(next)
  }
  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={t('Width of the details')}
      aria-orientation="vertical"
      aria-valuenow={width}
      aria-valuemin={LEAST}
      aria-valuemax={mostOf(screen)}
      onKeyDown={onKeyDown}
      onPointerDown={event => {
        if (event.button !== 0) return
        event.preventDefault() // no text is selected
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={event => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
        const next = fitted(screen - event.clientX, screen)
        onChange(next)
        // Not at the end: the last move may not be rendered then, and `width` is still the one before
        keepDrawerWidth(next)
      }}
      className="group absolute inset-y-0 -left-2 z-10 flex w-4 cursor-col-resize touch-none items-center justify-center focus:outline-none"
    >
      <span className="h-12 w-1.5 rounded-full bg-gray-400 group-hover:bg-blue-600 group-focus-visible:h-full group-focus-visible:bg-blue-600" />
    </div>
  )
}

function Content({ id, foot }: { id: string; foot: HTMLElement | null }) {
  const waiting = useWaiting(id)
  const { data, error, copiedAt, busy, retry } = useLoad('/claims/{id}', { path: { id } })
  if (error) return <ErrorText>{error}</ErrorText>
  if (!data) return <p className="mt-4 text-gray-600">{t('Loading…')}</p>
  // As on the page
  const isCopy = copiedAt !== null
  const claim = withWaiting(isCopy ? withoutServer(data) : data, waiting)
  const proposal = isCopy ? undefined : claim.proposals[0]
  const mustVote = proposal !== undefined && ownVote(claim, proposal)?.agrees === null
  return (
    <>
      <Facts claim={data} />
      <CopyNote {...{ copiedAt, busy, retry }} />
      <div className="mt-5 space-y-5">
        <ClaimNow claim={data} />
      </div>
      {foot &&
        claim.takesPart &&
        hasActions(claim, mustVote, isCopy) &&
        createPortal(
          <div className="border-t border-gray-200 px-6 py-3">
            <ClaimActions
              claim={claim}
              {...{ mustVote, isCopy }}
              onStep={step => goToStep(claim, step)}
            />
          </div>,
          foot
        )}
    </>
  )
}

const Facts = ({ claim }: { claim: Claim }) => (
  <>
    <KindLine claim={claim}>
      {claim.takesPart && <WhoSeesIt claim={claim} />}
      {!claim.result &&
        claim.expectedOn &&
        `${claim.takesPart ? '· ' : ''}${t('Known by {day}', { day: formatDay(claim.expectedOn) })}`}
    </KindLine>
    {claim.details && (
      <p className="mt-3 text-sm wrap-anywhere whitespace-pre-wrap text-gray-900">
        {claim.details}
      </p>
    )}
  </>
)

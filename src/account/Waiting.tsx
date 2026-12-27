import { useRef, useState, type ReactNode } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Link from '../Link'
import { formatTime, hashOfDraft } from './claims'
import { noteDelivery } from './delivery'
import { asText, linesOf, titleOf } from './inWords'
import { claimIdOf, dropWaiting, type Waiting as Item } from './outbox'
import { Button } from '../ui'
import { useWaiting } from './useWaiting'

/** What was saved, but is not on the server yet, or cannot be saved there. */
export default function Waiting({
  claimId,
  except,
  children,
}: {
  /** Only the changes of this claim, on its page */
  claimId?: string
  /** The key of the one that is open */
  except?: string
  /** What this means on the present page */
  children?: ReactNode
}) {
  const [asked, setAsked] = useState<Item | null>(null)
  const [message, setMessage] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const all = useWaiting(claimId).filter(({ key }) => key !== except)
  const waiting = all.filter(w => !w.problem)
  const refused = all.filter(w => w.problem)
  const drop = ({ key }: Item, message: string) => {
    dropWaiting(key)
    setMessage(message)
    ref.current?.focus() // the button is gone
  }
  return (
    <div ref={ref} tabIndex={-1} className="text-sm text-gray-900 focus:outline-none">
      {refused.map(item => (
        <Refused
          key={item.key}
          item={item}
          onDone={() => {
            drop(item, 'This is the version of the server.')
            noteDelivery()
          }}
        />
      ))}
      {waiting.length > 0 && (
        <section
          aria-label="Waiting to be sent"
          className="mt-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3"
        >
          <h2 className="font-semibold">Waiting to be sent</h2>
          <p>
            Saved on this device. It is sent on its own when there is a connection and this app is
            open. The time at which you saved it counts, but the time at which the server gets it is
            shown too. {children}
          </p>
          <ul>
            {waiting.map(item => (
              <li key={item.key} className="flex items-center justify-between gap-4 pt-2">
                <div className="min-w-0 wrap-anywhere">
                  {!claimId && <Title item={item} />}
                  <p>{linesOf(item.change)[0].join(': ')}</p>
                  <p className="text-gray-600">{formatTime(item.madeAt / 1000)}</p>
                </div>
                <div className="shrink-0">
                  <Button
                    look="quiet"
                    name={`Discard “${linesOf(item.change)[0].join(': ')}” for “${titleOf(item.change)}”`}
                    onClick={() => setAsked(item)}
                  >
                    Discard
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p role="status">{message}</p>
      <ConfirmDialog
        isOpen={asked !== null}
        onClose={() => setAsked(null)}
        onConfirm={() => asked && drop(asked, 'It is discarded.')}
        title="Discard this change?"
        message={
          asked
            ? `“${linesOf(asked.change)[0].join(': ')}” for “${titleOf(asked.change)}” is only on this device. You cannot undo this.`
            : ''
        }
        confirmLabel="Discard"
      />
    </div>
  )
}

function Title({ item }: { item: Item }) {
  const id = claimIdOf(item)
  if (item.change.kind === 'wager') return titleOf(item.change)
  return id === undefined ? (
    <Link to="new" suffix={hashOfDraft(item.key)}>
      {titleOf(item.change)}
    </Link>
  ) : (
    <Link to="claims" suffix={`/${id}`}>
      {titleOf(item.change)}
    </Link>
  )
}

/** The user keeps what they need of it, and then goes on with what the server has. */
function Refused({ item, onDone }: { item: Item; onDone: () => void }) {
  const [copied, setCopied] = useState<boolean | null>(null)
  const text = asText(item.change)
  const isConflict = item.problem!.code === 'conflict'
  const copy = async () => {
    setCopied(null) // so that the same message is read out again
    setCopied(
      await navigator.clipboard.writeText(text).then(
        () => true,
        () => false
      )
    )
  }
  return (
    <section
      aria-label="Not saved"
      className="mt-6 space-y-2 rounded-lg border border-red-300 bg-red-50 px-4 py-3"
    >
      <h2 className="font-semibold">
        {isConflict ? 'Changed on the server in the meantime' : 'The server did not take this'}
      </h2>
      <p role="alert">
        {isConflict
          ? 'Somewhere else, for example on another device, the same was changed. So this was not saved. Copy what you still need, then load the version of the server.'
          : `${item.problem!.message} Copy what you still need.`}
      </p>
      <p className="rounded-md border border-gray-300 bg-white p-3 wrap-anywhere whitespace-pre-wrap">
        {text}
      </p>
      <p className="text-gray-700">You saved this on {formatTime(item.madeAt / 1000)}.</p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => void copy()}>Copy</Button>
        <Button look="primary" onClick={onDone}>
          {isConflict ? 'Load the version of the server' : 'Remove it here'}
        </Button>
      </div>
      <p role="status">
        {copied !== null && (copied ? 'Copied.' : 'Could not copy it. Select the text above.')}
      </p>
    </section>
  )
}

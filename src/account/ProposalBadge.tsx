import { t, type Text } from '../i18n'
import type { ProposalState } from './proposals'

const TEXTS: Record<ProposalState, Text> = {
  disputed: 'Result disputed',
  asked: 'Your answer is missing',
  waits: 'Result proposed',
  askedToCancel: 'Your answer is missing',
  waitsToCancel: 'Cancelling proposed',
  askedToChange: 'Your answer is missing',
  waitsToChange: 'Change proposed',
  askedToShare: 'Your answer is missing',
  waitsToShare: 'Question about a group',
  askedForLink: 'Your answer is missing',
  waitsForLink: 'Public link proposed',
}

const LOOKS: Record<ProposalState, string> = {
  disputed: 'bg-red-100 text-red-900',
  asked: 'bg-red-100 text-red-900',
  waits: 'bg-gray-200 text-gray-900',
  askedToCancel: 'bg-red-100 text-red-900',
  waitsToCancel: 'bg-gray-200 text-gray-900',
  askedToChange: 'bg-red-100 text-red-900',
  waitsToChange: 'bg-gray-200 text-gray-900',
  askedToShare: 'bg-red-100 text-red-900',
  waitsToShare: 'bg-gray-200 text-gray-900',
  askedForLink: 'bg-red-100 text-red-900',
  waitsForLink: 'bg-gray-200 text-gray-900',
}

export default function ProposalBadge({ state }: { state: ProposalState }) {
  return (
    <span
      className={`inline-block rounded px-1.5 py-0.5 align-middle text-xs font-medium ${LOOKS[state]}`}
    >
      {t(TEXTS[state])}
    </span>
  )
}

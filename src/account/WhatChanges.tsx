import { percent, type Claim } from './claims'
import { differencesOf, renamedIn, type Text } from './proposals'
import { listed } from './roundActions'
import { wordDiff, type Part } from './wordDiff'

/** The present and the proposed text, for nobody to agree to what they have not read. */
export default function WhatChanges({ claim, change }: { claim: Claim; change: Text }) {
  const paid =
    claim.settlements.length > 0 ? ', and so does who pays whom with the present result' : ''
  const renamed = renamedIn(claim, change)
  const taken = renamed.filter(r => r.isTaken).map(r => `“${r.to}”`)
  return (
    <div className="space-y-3 text-sm wrap-anywhere text-gray-700">
      <dl className="space-y-3">
        {differencesOf(claim, change).map(({ name, now, proposed }) => {
          const [before, after] = wordDiff(now, proposed)
          return (
            <div key={name}>
              <dt className="font-medium text-gray-900">{name}</dt>
              <dd className="mt-1 border-l-4 border-gray-300 pl-2 whitespace-pre-wrap">
                <span className="font-medium">Now: </span>
                <Marked parts={before} look="bg-red-100 line-through" />
              </dd>
              <dd className="mt-1 border-l-4 border-blue-600 pl-2 whitespace-pre-wrap text-gray-900">
                <span className="font-medium">Proposed: </span>
                <Marked parts={after} look="bg-green-100 font-semibold" />
              </dd>
            </div>
          )
        })}
      </dl>
      {taken.length > 0 && (
        <p className="font-medium text-gray-900">
          Careful: {listed(taken)}{' '}
          {taken.length === 1
            ? 'is the name of another outcome now.'
            : 'are the names of other outcomes now.'}{' '}
          The numbers of all stay where they are, so they mean something else then.
          {claim.settlements.length > 0 && ' But who pays whom stays the same.'}
        </p>
      )}
      {renamed.length > 0 && (
        <ul className="space-y-1">
          {renamed.map(r => (
            <li key={r.from}>
              {r.numbers.length === 1
                ? `Your ${percent(r.numbers[0])} for “${r.from}” then counts for “${r.to}”.`
                : r.numbers.length > 1 && `Your numbers for “${r.from}” then count for “${r.to}”.`}
              {r.isResult && ` The result “${r.from}” then reads “${r.to}”.`}
            </li>
          ))}
        </ul>
      )}
      {taken.length === 0 && <p>The numbers and amounts of all stay as they are{paid}.</p>}
    </div>
  )
}

const Marked = ({ parts, look }: { parts: Part[]; look: string }) =>
  parts.map(({ text, isNew }, i) =>
    isNew ? (
      <mark key={i} className={`rounded text-inherit ${look}`}>
        {text}
      </mark>
    ) : (
      text
    )
  )

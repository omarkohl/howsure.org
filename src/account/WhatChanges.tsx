import { t, listOf, plural } from '../i18n'
import { percent, type Claim } from './claims'
import { differencesOf, renamedIn, type Text } from './proposals'
import { wordDiff, type Part } from './wordDiff'

/** The present and the proposed text, for nobody to agree to what they have not read. */
export default function WhatChanges({ claim, change }: { claim: Claim; change: Text }) {
  const renamed = renamedIn(claim, change)
  const taken = renamed.filter(r => r.isTaken).map(r => t('“{text}”', { text: r.to }))
  return (
    <div className="space-y-3 text-sm wrap-anywhere text-gray-700">
      <dl className="space-y-3">
        {differencesOf(claim, change).map(({ name, now, proposed }) => {
          const [before, after] = wordDiff(now, proposed)
          return (
            <div key={name}>
              <dt className="font-medium text-gray-900">{name}</dt>
              <dd className="mt-1 border-l-4 border-gray-300 pl-2 whitespace-pre-wrap">
                <span className="font-medium">{t('Now:')}</span>{' '}
                <Marked parts={before} look="bg-red-100 line-through" />
              </dd>
              <dd className="mt-1 border-l-4 border-blue-600 pl-2 whitespace-pre-wrap text-gray-900">
                <span className="font-medium">{t('Proposed:')}</span>{' '}
                <Marked parts={after} look="bg-green-100 font-semibold" />
              </dd>
            </div>
          )
        })}
      </dl>
      {taken.length > 0 && (
        <p className="font-medium text-gray-900">
          {plural(
            taken.length,
            'Careful: {names} is the name of another outcome now.',
            'Careful: {names} are the names of other outcomes now.',
            { names: listOf(taken) }
          )}{' '}
          {t('The numbers of all stay where they are, so they mean something else then.')}
          {claim.settlements.length > 0 && ` ${t('But who pays whom stays the same.')}`}
        </p>
      )}
      {renamed.length > 0 && (
        <ul className="space-y-1">
          {renamed.map(r => (
            <li key={r.from}>
              {r.numbers.length === 1
                ? t('Your {percent} for “{from}” then counts for “{to}”.', {
                    percent: percent(r.numbers[0]),
                    from: r.from,
                    to: r.to,
                  })
                : r.numbers.length > 1 &&
                  t('Your numbers for “{from}” then count for “{to}”.', { from: r.from, to: r.to })}
              {r.isResult &&
                ` ${t('The result “{from}” then reads “{to}”.', { from: r.from, to: r.to })}`}
            </li>
          ))}
        </ul>
      )}
      {taken.length === 0 && (
        <p>
          {claim.settlements.length > 0
            ? t(
                'The numbers and amounts of all stay as they are, and so does who pays whom with the present result.'
              )
            : t('The numbers and amounts of all stay as they are.')}
        </p>
      )}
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

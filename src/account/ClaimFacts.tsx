import { t } from '../i18n'
import { useId } from 'react'
import { formatDay, formatTime, inTimes, orNone, type Claim } from './claims'
import { whoHasLeft } from './roundActions'

/** What a claim is about, and when it was made */
export default function ClaimFacts({ claim }: { claim: Claim }) {
  const [first] = claim.entries
  const left = whoHasLeft(claim)
  return (
    <>
      <Rows
        rows={[
          [t('Details'), orNone(claim.details)],
          [t('Outcomes'), claim.outcomes.map(o => o.label).join(', ')],
          [t('Result expected on'), claim.expectedOn ? formatDay(claim.expectedOn) : t('Not set')],
          ...(claim.createdAt === null
            ? []
            : [
                [
                  t('Created'),
                  inTimes(
                    claim.createdAt,
                    first?.createdAt === claim.createdAt ? first.madeAt : null
                  ),
                ],
              ]),
          ...(claim.editedAt === null
            ? []
            : [[t('Last edited'), inTimes(claim.editedAt, claim.editedMadeAt)]]),
          ...(left ? [[t('Has left the wager'), left]] : []),
        ]}
      />
      <EarlierTexts {...claim} />
    </>
  )
}

function EarlierTexts({ versions }: Claim) {
  const titleId = useId()
  if (versions.length === 0) return null
  return (
    <section aria-labelledby={titleId} className="space-y-3 text-sm text-gray-900">
      <h2 id={titleId} className="font-semibold">
        {t('Earlier texts')}
      </h2>
      <ol reversed aria-labelledby={titleId} className="space-y-3">
        {[...versions].reverse().map(({ text, details, outcomes, replacedAt }, i) => (
          <li key={i} className="border-l-4 border-gray-300 pl-3">
            <p className="text-gray-600">{t('Until {time}', { time: formatTime(replacedAt) })}</p>
            <Rows
              rows={[
                [t('Claim'), text],
                [t('Details'), orNone(details)],
                [t('Outcomes'), outcomes.join(', ')],
              ]}
            />
          </li>
        ))}
      </ol>
    </section>
  )
}

function Rows({ rows }: { rows: string[][] }) {
  return (
    <dl className="space-y-3 text-sm text-gray-900">
      {rows.map(([name, value]) => (
        <div key={name}>
          <dt className="text-gray-600">{name}</dt>
          <dd className="wrap-anywhere whitespace-pre-wrap">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

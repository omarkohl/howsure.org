import FieldError from '../ui/FieldError'
import Trans from '../i18n/Trans'
import { t } from '../i18n'
import { call } from './api'
import { labelsOf, resultInWords, type Claim } from './claims'
import { FormPage } from './ClaimForms'
import type { FormProps } from './useSaving'
import DayField from './DayField'
import { today, whenKnown } from './days'
import { invalid } from './invalid'
import Pills from '../ui/Pills'
import {
  cancelOf,
  changeOf,
  lateRounds,
  proposalOf,
  proposeName,
  shareOf,
  proposesResult,
} from './proposals'
import { orPresentState } from './roundActions'
import { asUser } from './session'
import { Button } from '../ui'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'
import { useTryKey } from './useTryKey'
import WhatFollows from './WhatFollows'

const INVALID = 'none'

interface Draft {
  /** The id of the outcome, `INVALID`, or empty for no choice yet */
  outcome: string
  /** Null: today, whenever it is sent */
  day: string | null
  allRounds: boolean
  /** What the user has seen: another proposal or result needs another look */
  about: string
}

const aboutOf = (claim: Claim) =>
  JSON.stringify([
    claim.proposals.map(p => p.id),
    claim.result,
    claim.rounds.map(r => r.cancelledAt),
    [claim.text, claim.details, claim.outcomes],
  ])

/**
 * Asks the others to agree to a result. It cannot wait on the device: until it is sent, somebody else can have
 * proposed something too.
 */
export default function ProposeForm({
  claim,
  onSaved,
  onCancel,
  onReload,
}: Omit<FormProps, 'onNotSaved'> & {
  /** The claim as it is now. The form stays open if there can still be a proposal. */
  onReload: (claim: Claim) => void
}) {
  const present = proposalOf(claim)
  const toCancel = cancelOf(claim)
  const { draft, change, clear, goOnWith } = useDraft<Draft>(
    `propose.${claim.id}`,
    () => ({ outcome: '', day: null, allRounds: false, about: aboutOf(claim) }),
    ({ about }) => about
  )
  const { busy, problem, error, run } = useRequest()
  const isOpen = useIsOpen()
  const withKey = useTryKey()

  const known = whenKnown(draft.day || today())
  const isLate = lateRounds(claim, known.knownAt).length > 0
  const result = {
    outcome: draft.outcome === INVALID ? null : Number(draft.outcome),
    ...known,
    allRounds: isLate && draft.outcome !== INVALID && draft.allRounds,
  }
  const send = async () => {
    if (!draft.outcome) throw invalid(t('Choose what happened.'), 'outcome')
    if (known.knownOn > today()) {
      throw invalid(t('The day must not be in the future.'), 'day')
    }
    const { id, version } = claim
    const body = { version, kind: 'result' as const, result }
    const saved = await orPresentState(
      claim,
      withKey(body, key =>
        asUser(call('post', '/claims/{id}/proposals', { path: { id }, body: { ...body, key } }))
      ),
      now => {
        // Under another name it would be another result
        if (labelsOf(now) !== labelsOf(claim)) change({ outcome: '' })
        goOnWith({ ...draft, about: aboutOf(now) })
        onReload(now)
      }
    )
    if (isOpen()) clear()
    onSaved(saved, isOpen())
  }
  return (
    <FormPage
      title={proposeName(claim)}
      submitLabel={t('Propose')}
      claim={claim}
      withoutConnection={t('You can only propose something with one.')}
      busy={busy}
      problem={problem}
      error={error}
      onSubmit={() => void run(send)}
      onCancel={() => {
        clear()
        onCancel()
      }}
    >
      {(present || claim.result) && (
        <p className="text-sm wrap-anywhere text-gray-700">
          {present &&
            `${proposesResult(claim, present)} ${t('Not all agree. Your proposal takes the place of that one, and all answer again.')} `}
          {claim.result &&
            t(
              'The present result is “{result}”. It goes on counting until all agree to another one.',
              { result: resultInWords(claim.outcomes, claim.result) }
            )}
        </p>
      )}
      {toCancel && (
        <p className="text-sm text-gray-700">
          {t(
            'It is proposed to cancel the wager. That ends with your proposal: the wager counts then.'
          )}
        </p>
      )}
      {changeOf(claim) && (
        <p className="text-sm text-gray-700">
          {t(
            'It is proposed to change the text. That ends with your proposal: the present text counts.'
          )}
        </p>
      )}
      {shareOf(claim) && (
        <p className="text-sm text-gray-700">
          {t(
            'It is proposed to change which group sees the wager. That ends with your proposal: nothing changes about it.'
          )}
        </p>
      )}
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-900">{t('What happened?')}</p>
        <Pills
          label={t('What happened?')}
          options={[
            ...claim.outcomes.map(o => ({ value: String(o.id), name: o.label })),
            { value: INVALID, name: t('No valid result') },
          ]}
          value={draft.outcome}
          onChange={outcome => change({ outcome })}
        />
        <FieldError at="outcome" />
      </div>
      {draft.day === null ? (
        <p className="text-sm text-gray-700">
          <Trans
            text="Known since today. {button}"
            button={
              <Button look="quiet" onClick={() => change({ day: today() })}>
                {t('Another day')}
              </Button>
            }
          />
        </p>
      ) : (
        <DayField
          at="day"
          label={t('Known since')}
          hint={t(
            'For the own scores, the numbers count until the end of this day. A wager that started later does not count, unless all agree to it.'
          )}
          max={today()}
          value={draft.day}
          onChange={day => change({ day })}
        />
      )}
      {draft.outcome && (
        <section
          aria-label={t('What follows')}
          className="space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm wrap-anywhere text-gray-700"
        >
          <p className="font-semibold text-gray-900">{t('If all agree')}</p>
          <WhatFollows claim={claim} result={result} />
          {isLate && result.outcome !== null && (
            <Pills
              label={t('Should the wager count that started later?')}
              options={[
                { value: 'no', name: t('Do not count it') },
                { value: 'yes', name: t('Count it all the same') },
              ]}
              value={result.allRounds ? 'yes' : 'no'}
              onChange={value => change({ allRounds: value === 'yes' })}
            />
          )}
        </section>
      )}
      <p className="text-sm text-gray-700">
        {t('All others with an account have to agree.')}{' '}
        {claim.result
          ? t(
              'Everybody has to answer: silence does not count, as this changes a result that all have agreed to.'
            )
          : result.allRounds
            ? t(
                'Everybody has to answer: silence does not count, as the wager would count that started when the result was known already.'
              )
            : t(
                'Whoever does not answer for 7 days agrees too, except for those who have disagreed with a result of this wager before.'
              )}
      </p>
    </FormPage>
  )
}

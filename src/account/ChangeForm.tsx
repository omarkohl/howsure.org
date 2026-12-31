import { t } from '../i18n'
import type { Outcome } from '../domain/wager'
import { asOutcomes, type Claim } from './claims'
import { FormPage } from './ClaimForms'
import type { FormProps } from './useSaving'
import { MoreFields } from './fields'
import { OthersSeeText } from './GroupsSeeIt'
import { invalid } from './invalid'
import { differencesOf, proposeToChange, type Text } from './proposals'
import { orPresentState } from './roundActions'
import { whoHasToAgree } from './sharing'
import ClaimInput from '../components/ClaimInput'
import { useDraft } from './useDraft'
import { useIsOpen } from './useIsOpen'
import { useRequest } from './useRequest'
import { useTryKey } from './useTryKey'
import WhatChanges from './WhatChanges'

interface Draft {
  text: string
  details: string
  outcomes: Outcome[]
}

const draftOf = (claim: Claim): Draft => ({
  text: claim.text,
  details: claim.details,
  outcomes: asOutcomes(claim),
})

/** What the user has not touched stays as it is, with the spaces around it. */
const orPresent = (typed: string, present: string) =>
  typed.trim() === present.trim() ? present : typed.trim()

const textOf = (claim: Claim, draft: Draft): Text => ({
  text: orPresent(draft.text, claim.text),
  details: orPresent(draft.details, claim.details),
  outcomes: claim.outcomes.map((o, i) => ({
    id: o.id,
    label: orPresent(draft.outcomes[i].label, o.label),
  })),
})

/** The same change for the claim as it is now, so that nothing is undone that others have changed. */
function onTopOf(now: Claim, seen: Claim, draft: Draft): Draft {
  const mine = textOf(seen, draft)
  return {
    text: mine.text === seen.text ? now.text : draft.text,
    details: mine.details === seen.details ? now.details : draft.details,
    outcomes: asOutcomes(now).map((o, i) =>
      mine.outcomes[i].label === seen.outcomes[i].label ? o : draft.outcomes[i]
    ),
  }
}

/**
 * Asks the others to agree to another text. It cannot wait on the device: until it is sent, somebody else can have
 * proposed something too.
 */
export default function ChangeForm({
  claim,
  onSaved,
  onCancel,
  onReload,
}: Omit<FormProps, 'onNotSaved'> & {
  /** The claim as it is now. The form stays open if there can still be a proposal. */
  onReload: (claim: Claim) => void
}) {
  const { draft, change, clear, goOnWith } = useDraft(`change.${claim.id}`, () => draftOf(claim))
  const { busy, problem, error, run } = useRequest()
  const isOpen = useIsOpen()
  const withKey = useTryKey()
  const proposed = textOf(claim, draft)
  const isDifferent = differencesOf(claim, proposed).length > 0
  const send = async () => {
    if (!proposed.text) throw invalid(t('Write down the claim.'), 'text')
    if (proposed.outcomes.some(o => !o.label)) {
      throw invalid(t('Each outcome needs a name.'), 'outcomes')
    }
    if (!isDifferent) throw invalid(t('Nothing is different yet.'))
    const saved = await orPresentState(
      claim,
      withKey([claim.version, proposed], key => proposeToChange(claim, proposed, key)),
      now => {
        change(onTopOf(now, claim, draft))
        goOnWith(draftOf(now))
        onReload(now)
      }
    )
    if (isOpen()) clear()
    onSaved(saved, isOpen())
  }
  return (
    <FormPage
      title={t('Propose a change')}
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
      <p className="text-sm wrap-anywhere text-gray-700">
        {t('All have bet on the present text.')} {whoHasToAgree({ ...claim, waiting: null })}{' '}
        {t('Until it is decided, the present text counts.')}
      </p>
      <ClaimInput value={draft.text} onChange={text => change({ text })} />
      <MoreFields
        draft={draft}
        onChange={({ outcomes, details }) =>
          change({ ...(outcomes && { outcomes }), ...(details !== undefined && { details }) })
        }
        outcomesFixedBy={t(
          'People have bet on them, so you can rename them, but not add or remove any.'
        )}
      />
      <OthersSeeText claim={claim} />
      {isDifferent && (
        <section
          aria-label={t('What changes')}
          className="space-y-2 rounded-lg border border-gray-200 bg-gray-50 p-3"
        >
          <p className="text-sm font-semibold text-gray-900">{t('If all agree')}</p>
          <WhatChanges claim={claim} change={proposed} />
        </section>
      )}
    </FormPage>
  )
}

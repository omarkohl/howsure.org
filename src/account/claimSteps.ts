import { t } from '../i18n'
import { queryOfView } from '../pageView'
import { navigate } from '../navigation'
import { pathFor } from '../routes'
import { claimPath, hasOthers, isWager, queryOfAgain, type Claim } from './claims'
import { proposalOf, proposeName, whatIsAsked } from './proposals'
import { canShare, updateName } from './sharing'

/** A form of the page of a claim, which its address has too */
export const FORMS = [
  'update',
  'edit',
  'bet',
  'answer',
  'invite',
  'propose',
  'change',
  'share',
  'show',
  'publish',
] as const
export type Form = (typeof FORMS)[number]

/** What the page asks in a dialog or at its bottom, and what its address does not have */
const QUESTIONS = ['result', 'start', 'cancel', 'copy', 'leave', 'delete'] as const
export type Question = (typeof QUESTIONS)[number]

/** Something that the user can do with a claim. `vote`: to answer what somebody proposes */
export type Step = Form | Question | 'again' | 'vote'

export interface NamedStep {
  step: Step
  name: string
}

/** In the history entry: the page of the claim asks this at once. */
export interface Asking {
  asks?: Question
}

const isForm = (step: Step): step is Form => (FORMS as readonly Step[]).includes(step)
const isQuestion = (step: Step): step is Question => (QUESTIONS as readonly Step[]).includes(step)

export const openAgain = (claim: Claim) =>
  navigate(pathFor('new', import.meta.env.BASE_URL) + queryOfAgain(claim))

/** From a list: the page of the claim opens and goes on there. */
export function goToStep(claim: Claim, step: Step): void {
  if (step === 'again') return openAgain(claim)
  navigate(
    claimPath(claim.id) + (isForm(step) ? queryOfView(step) : ''),
    isQuestion(step) ? ({ asks: step } satisfies Asking) : undefined
  )
}

export const resultName = (claim: Claim) => (claim.result ? t('Change result') : t('Resolve'))
export const againName = (claim: Claim) =>
  !isWager(claim) ? t('Predict again') : claim.result ? t('Wager again') : t('Copy as a new wager')
export const toWagerName = () => t('Make it a wager')

/** The bet that the user can cancel, or propose to */
export const cancellable = (claim: Claim) => claim.rounds.find(r => r.mayCancel)

/** The result, by the user alone or with the consent of the others */
export function resultStep(claim: Claim): NamedStep | null {
  if (claim.may.setResult) return { step: 'result', name: resultName(claim) }
  return claim.may.proposeResult ? { step: 'propose', name: proposeName(claim) } : null
}

/** What one needs now and then, for "More", in groups: about the numbers, the claim, who sees it, and its end. */
export function rareSteps(claim: Claim): NamedStep[][] {
  const { may, waiting, result, link } = claim
  const change = resultStep(claim)
  const named = (step: Step, name: string, isPossible: unknown): NamedStep[] =>
    isPossible ? [{ step, name }] : []
  return [
    [
      ...named('update', updateName(claim), isWager(claim) && may.addEntry && !waiting),
      ...(change && result ? [change] : []),
      ...named('again', againName(claim), claim.askAgain),
    ],
    [
      ...named('edit', t('Edit'), may.edit),
      ...named('change', t('Propose a change'), may.proposeChange),
      ...named('copy', t('Make my own copy'), may.copy),
    ],
    [
      ...named('show', t('Show the wager to a group'), may.proposeShare),
      ...named(
        'share',
        isWager(claim) ? t('Share my numbers with a group') : t('Share with a group'),
        canShare(claim)
      ),
      ...named('publish', t('Make a public link'), may.proposeLink && !link),
    ],
    [
      ...named('cancel', t('Cancel the wager'), cancellable(claim)),
      ...named('leave', t('Leave the wager'), may.leave),
      ...named('delete', isWager(claim) ? t('Delete wager') : t('Delete prediction'), may.delete),
    ],
  ].filter(group => group.length > 0)
}

/** Why something is missing in "More": one reason for all of it, for somebody who could propose it at another time */
export function whyLess(claim: Claim): string | null {
  if (!hasOthers(claim) || claim.may.proposeChange) return null
  const asked = whatIsAsked(claim)
  if (asked)
    return t(
      'First all have to decide {asked}. After that, you can propose something else, for example another text, or to cancel the wager.',
      { asked }
    )
  return proposalOf(claim)
    ? t(
        'While a result is proposed, nobody can propose anything else. If you want that, do not agree, or withdraw the proposal.'
      )
    : t('At the moment, nobody can propose a change. Try again later.')
}

/** Whether there is anything to do, for the space at the bottom */
export const hasActions = (claim: Claim, mustVote: boolean, isCopy: boolean) =>
  mustVote ||
  resultStep(claim) !== null ||
  claim.may.addEntry ||
  claim.may.addRound ||
  claim.may.answer ||
  claim.may.startRound ||
  rareSteps(claim).length > 0 ||
  (!isCopy && whyLess(claim) !== null)

import { getOwner } from './account'
import { answerOf, type AnswerDraft } from './bets'
import { draftName, type Claim } from './claims'
import { writeDraft } from './drafts'

export const answerDraft = (claim: Claim) => draftName('answer', claim)

/** What the user has typed somewhere else goes into the form with the own numbers for the round that waits. */
export function keepForAnswer(
  claim: Claim,
  { own, ...typed }: Pick<AnswerDraft, 'own' | 'note' | 'maxBet'> & Partial<AnswerDraft>
): void {
  const saved = answerOf(claim)
  writeDraft(answerDraft(claim), getOwner(), saved, {
    ...saved,
    ...typed,
    // The page of an invitation knows no ids of outcomes
    own: own.map((n, i) => ({ ...n, outcomeId: saved.own[i].outcomeId })),
  })
}

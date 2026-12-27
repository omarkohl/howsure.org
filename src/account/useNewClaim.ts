import { DEFAULT_STAKES } from '../domain/defaults'
import { getSavedStakes } from '../storage/stakesPreference'
import { ApiError } from './api'
import { betDraftName, betDraftOf, cleanName, completed, toAmount, toRound } from './bets'
import { newBet, toNewClaim, type Claim, type GuestBet, type NewBet } from './claims'
import { save as saveChange } from './delivery'
import { dropDraft, dropNew } from './drafts'
import { toHundredths } from './ownNumbers'
import { fittingGroups, groupAtFirst, isGuest, planFor } from './table/people'
import { useKnown } from './table/useKnown'
import { useIsOpen } from './useIsOpen'
import { useNewPrediction } from './useNewPrediction'
import { useRequest } from './useRequest'

/** What came of it, if the form is still there */
export interface Done {
  key: string
  text: string
  /** Undefined if it had to wait for a connection */
  id?: string
  /** The claim is there, but not the bet: why */
  notStarted?: string
}

/** A form for a new prediction or wager: with people it is a wager, without them a prediction. */
export function useNewClaim({
  onDone,
  ...form
}: Parameters<typeof useNewPrediction>[0] & { onDone: (done: Done) => void }) {
  const { draft, change, busy, error, earlier, save } = useNewPrediction(form)
  const { bet = newBet() } = draft
  const { groups, known, retry } = useKnown()
  const { people } = bet
  const guests = people.filter(isGuest)
  const plan = planFor(people, !bet.isOfOthers)
  const isBet = plan === 'bet'
  const fitting = isBet ? fittingGroups(groups, people) : []
  const first = isBet ? groupAtFirst(groups, people, bet.table) : undefined
  // A choice of the user stays as long as it is possible
  const seenBy = bet.groups
    ? fitting.filter(g => bet.groups!.some(chosen => chosen.id === g.id))
    : first
      ? [first]
      : []
  const stakes = bet.stakes ?? getSavedStakes() ?? DEFAULT_STAKES
  const starting = useRequest()
  const isOpen = useIsOpen()
  const about = { key: draft.key, text: draft.text.trim() }

  /** The claim is there. If the bet does not start, the form for it goes on: saving has filled it in. */
  const startBet = (claim: Claim, bet: NewBet) =>
    starting.run(async () => {
      try {
        const body = toRound(completed(claim, betDraftOf(claim, bet)))
        const names = bet.groups?.map(g => g.name) ?? []
        await saveChange({
          ...{ kind: 'bet', claim, body },
          ...(names.length > 0 && { groups: names }),
        })
        dropDraft(betDraftName(claim))
        if (isOpen()) onDone({ ...about, id: claim.id })
      } catch (error) {
        if (!(error instanceof ApiError)) throw error
        if (isOpen()) onDone({ ...about, id: claim.id, notStarted: error.message })
      }
    })

  /** Claim and bet in one request. So it can wait for a connection, but it has no groups and no note. */
  const sendAtOnce = (guestBets: Record<string, GuestBet>) =>
    starting.run(async () => {
      const { text, details, expectedOn, outcomes, probabilities } = toNewClaim(draft)
      const participants = [
        ...(bet.isOfOthers ? [] : [{ name: null, probabilities, maxBet: toAmount(bet.maxBet) }]),
        ...guests.map(({ key, name }) => ({
          name: cleanName(name),
          probabilities: toHundredths(guestBets[key].numbers),
          maxBet: toAmount(guestBets[key].maxBet),
        })),
      ]
      // Not the key of the draft: that may have become a prediction before
      const key = `${draft.key} ${bet.isOfOthers ? 'others' : 'bet'}`
      const body = { key, text, details, expectedOn, outcomes, stakes, participants }
      const result = await saveChange({ kind: 'wager', body })
      dropNew(draft.key)
      if (!isOpen()) return
      onDone({ key, text, id: result.kind === 'saved' ? result.claim.id : undefined })
    })

  const send = (what: Partial<NewBet> = {}) => {
    const sent = { ...bet, ...what, groups: seenBy.map(({ id, name }) => ({ id, name })) }
    void save(
      result => {
        if (result.kind === 'saved' && people.length > 0) void startBet(result.claim, sent)
        else onDone({ ...about, id: result.kind === 'saved' ? result.claim.id : undefined })
      },
      { bet: people.length > 0 ? sent : undefined }
    )
  }
  return {
    ...{ draft, change, bet, people, guests, plan, stakes, groups, known, fitting, seenBy },
    changeBet: (what: Partial<NewBet>) => change({ bet: { ...bet, ...what } }),
    ...{ busy: busy || starting.busy, error: error || starting.error, earlier },
    ...{ send, sendAtOnce, reloadKnown: retry },
  }
}

import { saveAmount } from '../storage/amountPreference'
import { ApiError } from './api'
import { betDraftName, betDraftOf, cleanName, completed, toAmount, toRound, whenBet } from './bets'
import { newBet, toNewClaim, type Claim, type GuestBet, type NewBet } from './claims'
import { save as saveChange } from './delivery'
import { dropDraft, dropNew } from './drafts'
import { tellPeople, type Told } from './linkMails'
import { toHundredths } from './ownNumbers'
import { useBet } from './useBet'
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
  /** What the page of the claim says about those who were just added */
  told?: Told
}

/** A form for a new prediction or wager: with people it is a wager, without them a prediction. */
export function useNewClaim({
  onDone,
  ...form
}: Parameters<typeof useNewPrediction>[0] & { onDone: (done: Done) => void }) {
  const { draft, change, busy, problem, error, earlier, save } = useNewPrediction(form)
  const { bet = newBet() } = draft
  const choices = useBet(bet)
  const { people, guests, known, stakes, decided } = choices
  const starting = useRequest()
  const isOpen = useIsOpen()
  const about = { key: draft.key, text: draft.text.trim() }

  const tell = (claim: Claim, { people, guestBets }: Pick<NewBet, 'people' | 'guestBets'>) =>
    tellPeople(claim, people, known, guestBets)

  /** The claim is there. If the bet does not start, the form for it goes on: saving has filled it in. */
  const startBet = (claim: Claim, bet: NewBet) =>
    starting.run(async () => {
      try {
        const round = toRound(completed(claim, betDraftOf(claim, bet)))
        const body = { ...round, ...whenBet(bet.people, draft.madeOn) }
        const names = bet.groups?.map(g => g.name) ?? []
        const result = await saveChange({
          ...{ kind: 'bet', claim, body },
          ...(names.length > 0 && { groups: names }),
        })
        dropDraft(betDraftName(claim))
        const told = result.kind === 'saved' ? await tell(result.claim, bet) : undefined
        if (isOpen()) onDone({ ...about, id: claim.id, told })
      } catch (error) {
        if (!(error instanceof ApiError)) throw error
        if (isOpen()) onDone({ ...about, id: claim.id, notStarted: error.message })
      }
    })

  /** Claim and bet in one request. So it can wait for a connection, but it has no groups and no note. */
  const sendAtOnce = (guestBets: Record<string, GuestBet>) =>
    starting.run(async () => {
      const { text, details, expectedOn, outcomes, probabilities, madeAt } = toNewClaim(draft)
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
      const about = { text, details, expectedOn, outcomes, ...(madeAt !== undefined && { madeAt }) }
      const body = { key, ...about, stakes, participants }
      const result = await saveChange({ kind: 'wager', body })
      dropNew(draft.key)
      const told =
        result.kind === 'saved' ? await tell(result.claim, { people, guestBets }) : undefined
      if (!isOpen()) return
      onDone({ key, text, id: result.kind === 'saved' ? result.claim.id : undefined, told })
    })

  const send = (what: Partial<NewBet> = {}) => {
    const sent = { ...decided, ...what }
    if (people.length > 0) saveAmount(bet.maxBet)
    void save(
      result => {
        if (result.kind === 'saved' && people.length > 0) void startBet(result.claim, sent)
        else onDone({ ...about, id: result.kind === 'saved' ? result.claim.id : undefined })
      },
      { bet: people.length > 0 ? sent : undefined }
    )
  }
  return {
    ...{ ...choices, draft, change, bet },
    changeBet: (what: Partial<NewBet>) => change({ bet: { ...bet, ...what } }),
    ...{ busy: busy || starting.busy, error: error || starting.error, earlier },
    problem: problem ?? starting.problem,
    ...{ send, sendAtOnce },
  }
}

import { useState } from 'react'
import PayoutPreview from '../components/PayoutPreview'
import {
  basisOfBet,
  betDraftName,
  completed,
  draftBetters,
  MAX_OTHERS,
  newBetDraft,
  rounding,
  toRound,
  toWager,
} from './bets'
import { ClaimForm, type FormProps } from './ClaimForms'
import { inWords } from './claims'
import { AmountField, NumbersField } from './fields'
import NewPeople from './NewPeople'
import { toHundredths } from './ownNumbers'
import { WHEN_IT_STARTS } from './startRule'
import { toNextOnEnter } from './toNumbersOnEnter'
import GroupsField from './GroupsField'
import GroupsSeeIt from './GroupsSeeIt'
import { TextArea } from '../ui'
import { useDraft } from './useDraft'
import { useOwnGroups } from './useOwnGroups'
import { usePresentNumbers } from './useWaiting'

/**
 * Makes a wager of a prediction. The user types the numbers of people who are here; whoever is invited types
 * their own.
 */
export function BetForm(props: FormProps) {
  const { claim } = props
  const { draft, change, clear } = useDraft(betDraftName(claim), newBetDraft, basisOfBet)
  const ownGroups = useOwnGroups(draft.groups)
  const bet = completed(claim, { ...draft, groups: ownGroups.kept }, usePresentNumbers(claim))
  const { outcomes, own, guests, invited, stakes } = bet
  const others = guests.length + invited.length
  const invites = invited.length > 0
  const haveOwnAmounts = guests.length > 0 && guests.every(g => g.maxBet)
  // Only at first: from then on, the user opens and closes it
  const [startsOpen] = useState(draft.own !== null || draft.note !== '')
  // Whoever is filled in already needs no name
  const [startsInField] = useState(() =>
    [...draft.guests.map(g => g.name), ...draft.invited.map(p => p.text)].includes('')
  )

  return (
    <ClaimForm
      title="What do the others think?"
      submitLabel={invites ? 'Send invitations' : 'Start wager'}
      onEnter={toNextOnEnter}
      startsInField={startsInField}
      change={{
        kind: 'bet',
        claim,
        body: toRound(bet),
        ...(ownGroups.kept.length > 0 && { groups: ownGroups.kept.map(g => g.name) }),
      }}
      onRefused={({ code }) => {
        if (code === 'not_found') ownGroups.retry()
      }}
      clear={clear}
      {...props}
    >
      <div>
        <p className="mb-2 text-sm text-gray-700">
          Your prediction is saved. It becomes a wager when you start it here.
        </p>
        <p className="wrap-anywhere text-gray-900">
          You say <strong>{inWords(claim.outcomes, toHundredths(own))}</strong>.
        </p>
        <details open={startsOpen}>
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-medium text-blue-700">
            Change my numbers, or say why
          </summary>
          <div className="mt-2 space-y-6">
            <NumbersField outcomes={outcomes} numbers={own} onChange={own => change({ own })} />
            <TextArea
              label="Why?"
              optional
              value={draft.note}
              onChange={note => change({ note })}
            />
          </div>
        </details>
        <GroupsSeeIt claim={claim} />
      </div>

      <NewPeople
        outcomes={outcomes}
        guests={draft.guests}
        invited={draft.invited}
        room={MAX_OTHERS - others}
        onChange={change}
      />

      <div>
        <AmountField
          label={
            haveOwnAmounts
              ? 'You bet at most'
              : !invites
                ? undefined
                : guests.length > 0
                  ? 'You and your guests bet at most'
                  : 'You bet at most'
          }
          maxBet={draft.maxBet}
          stakes={stakes}
          onChange={change}
        />
        <p className="mt-2 text-sm text-gray-600">
          {invites
            ? `The people you invite choose their own amounts. The lowest one counts for everybody: whoever is further off pays the others, up to that. All numbers, amounts and notes stay hidden until the wager starts. ${WHEN_IT_STARTS}`
            : `Whoever is further off pays the others, up to ${haveOwnAmounts ? 'the lowest amount' : 'this amount'}.`}
          {rounding(1 + others, stakes)}
        </p>
      </div>
      <GroupsField own={ownGroups} invites={invites} onChange={groups => change({ groups })} />
      {!invites && (
        <PayoutPreview
          {...toWager(draftBetters(bet))}
          outcomes={outcomes}
          stakes={stakes}
          claim={claim.text}
          resolvedOutcomeId={null}
        />
      )}
    </ClaimForm>
  )
}

import { t } from '../i18n'
import type { components } from './api-types'
import type { Claim } from './claims'
import { withoutServer } from './claims'

export type PublicClaim = components['schemas']['PublicClaim']

/** What a visitor may do */
const NOTHING: Claim['may'] = {
  ...{ addEntry: false, addRound: false, addGuests: false, edit: false, changeText: false },
  ...{ changeOutcomes: false, setResult: false, delete: false, answer: false, copy: false },
  ...{ leave: false, leaveRound: false, manageRound: false, startRound: false },
  ...{ proposeChange: false, proposeResult: false, proposeShare: false, proposeLink: false },
  ...{ shareLog: false, shareLogAnywhere: false },
}

/** Whoever has no display name must not get their username here. */
const nameOf = ({ id, name }: PublicClaim['people'][number]) =>
  name ?? t('Person {value}', { value: id })

/** The same as somebody in a group sees it, so that the parts of that page can show it. */
export function toClaim(seen: PublicClaim): Claim {
  const { people, entries, rounds, waiting, settlements, ...rest } = seen
  const isWager = rounds.length > 0
  return withoutServer({
    ...rest,
    ...{ id: '', version: 0, createdAt: null, score: null, atRisk: 0, proposals: [] },
    ...{ logMovedTo: null, copyOf: null, askAgain: null, may: NOTHING, takesPart: false },
    ...{ groups: [], logGroups: [], deletedEntries: [], link: null },
    // Not "guest": that somebody has no account is nobody else's business
    participants: people.map(person => ({
      ...{ id: person.id, name: nameOf(person), kind: 'account', username: null, leftAt: null },
    })),
    entries: entries.map(({ person, ...entry }) => ({
      ...entry,
      participant: person,
      mayDelete: false,
    })),
    rounds: rounds.map(({ bets, ...round }) => ({
      ...round,
      mayCancel: false,
      participants: bets.map(({ person, ...bet }) => ({ ...bet, participant: person })),
    })),
    waiting: waiting ? { number: 1, createdAt: 0, people: [], invitations: [] } : null,
    settlements: settlements.map((s, i) => ({ ...s, id: i, mayMark: false })),
    logs: isWager
      ? []
      : people.map(({ id, score }) => ({ participant: id, score, waits: false, groups: [] })),
  })
}

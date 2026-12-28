import type { Claim } from '../account/claims'
import type { Group } from '../account/groups'
import { UNCHANGED } from './fakeServer'
import { NO_ROUND_WAITS, NOT_SHARED, NOTHING_ALLOWED } from './noRound'

/** What omar and Baani share with the groups “Choir” and “Quiz” */

export const STARTED = Date.parse('2026-10-10T12:00:00Z') / 1000
export const HOUR = 3600
export const entry = (id: number, participant: number, yes: number, rest: object = {}) => ({
  ...{ id, participant, round: null, note: '', createdAt: STARTED + id * HOUR, madeAt: null },
  ...{ mayDelete: false, probabilities: [yes, 10_000 - yes] },
  ...rest,
})
export const CHOIR = {
  id: 'CHOIR',
  name: 'Choir',
  members: 3,
  member: true,
  sharedAt: STARTED + 5 * HOUR,
}
export const QUIZ = { ...CHOIR, id: 'QUIZ', name: 'Quiz', members: 2 }

export const MINE: Claim = {
  ...NOT_SHARED,
  ...{ id: 'SNOW', text: 'It snows', details: 'In the city', expectedOn: null, createdAt: STARTED },
  ...UNCHANGED,
  ...{ version: 1, stakes: null },
  outcomes: [
    { id: 1, label: 'Yes' },
    { id: 2, label: 'No' },
  ],
  participants: [{ id: 5, kind: 'you', name: 'omar', username: 'omar', leftAt: null }],
  entries: [entry(1, 5, 7000), entry(2, 5, 8000, { note: 'The sky is grey', mayDelete: true })],
  ...{ rounds: [], atRisk: 0, waiting: null, result: null, score: null },
  ...{ settlements: [], proposals: [] },
  may: {
    ...{ ...NO_ROUND_WAITS, addEntry: true, addRound: true, edit: true, changeOutcomes: false },
    ...{ setResult: true, delete: true },
  },
}
export const SHARED: Claim = { ...MINE, logGroups: [CHOIR] }

/** What a member of the group gets of a prediction of Baani */
export const OF_BAANI: Claim = {
  ...MINE,
  ...{ version: 0, createdAt: null, takesPart: false, may: NOTHING_ALLOWED },
  participants: [{ id: 8, kind: 'account', name: 'Baani K.', username: 'baani', leftAt: null }],
  entries: [entry(1, 8, 7000), entry(3, 8, 4500, { note: 'It gets warmer' })],
  logs: [{ participant: 8, score: null, waits: false, groups: [CHOIR] }],
  deletedEntries: [{ participant: 8, createdAt: STARTED + 2 * HOUR, madeAt: null }],
}
export const RESULT = {
  ...{ outcome: 1, knownOn: '2026-10-12', knownAt: STARTED + 48 * HOUR },
  ...{ setAt: STARTED + 48 * HOUR, madeAt: null },
}

/** Omar and Baani, who shares her log with the group in which both are */
export const WAGER: Claim = {
  ...MINE,
  stakes: 'eur',
  participants: [...MINE.participants, ...OF_BAANI.participants],
  entries: [
    entry(1, 5, 7000),
    entry(2, 8, 1500),
    entry(3, 5, 8000, { round: 1 }),
    entry(4, 8, 3000, { round: 1 }),
    entry(5, 8, 2500, { note: 'I have changed my mind' }),
  ],
  rounds: [
    {
      ...{ number: 1, createdAt: STARTED, revealedAt: STARTED + 4 * HOUR, counts: true },
      ...{ cancelledAt: null, mayCancel: false },
      participants: [5, 8].map(participant => ({
        ...{ participant, maxBet: 1000, brier: null, payout: null },
      })),
    },
  ],
  atRisk: 1000,
  logs: OF_BAANI.logs,
  may: {
    ...{ ...MINE.may, addRound: false, edit: false, setResult: false, delete: false, copy: true },
    ...{ proposeResult: true, proposeChange: true, changeText: false, shareLogAnywhere: false },
  },
}

export const party = (kind: 'you' | 'account', name: string, username: string) => ({
  kind,
  name,
  username,
})
export const LINE = {
  ...{ id: 'SNOW', text: 'It snows', expectedOn: '2026-12-31', outcomes: MINE.outcomes },
  ...{ result: null, sharedAt: CHOIR.sharedAt, wager: null },
  logs: [{ participant: 8, ...party('account', 'Baani K.', 'baani') }],
}
export const group = (rest: Partial<Group> = {}): Group => ({
  ...{
    id: 'CHOIR',
    name: 'Choir',
    admin: true,
    link: null,
    invited: [],
    shared: [],
    withdrawn: [],
  },
  members: [
    { id: 1, name: 'omar', username: 'omar', admin: true, you: true },
    { id: 2, name: 'Baani K.', username: 'baani', admin: false, you: false },
  ],
  ...rest,
})

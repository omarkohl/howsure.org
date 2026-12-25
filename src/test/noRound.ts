/** For `Claim.may`, as long as no round waits for people and nobody else takes part */
export const NO_ROUND_WAITS = {
  copy: false,
  leave: false,
  proposeRound: false,
  addGuests: true,
  changeText: true,
  proposeChange: false,
  proposeResult: false,
  answer: false,
  leaveRound: false,
  manageRound: false,
  withdrawRound: false,
  startRound: false,
  shareLog: true,
  shareLogAnywhere: true,
  proposeShare: false,
}

/** For a payment that nobody has marked as received */
export const OPEN = { receivedAt: null, mayMark: false }

/** For a claim of which no group sees anything */
export const NOT_SHARED = {
  takesPart: true,
  groups: [],
  logGroups: [],
  logs: [],
  deletedEntries: [],
}

/** For somebody who only sees a claim in a group */
export const NOTHING_ALLOWED = {
  ...NO_ROUND_WAITS,
  ...{ addEntry: false, addRound: false, addGuests: false, edit: false, changeText: false },
  ...{ changeOutcomes: false, setResult: false, delete: false },
  ...{ shareLog: false, shareLogAnywhere: false },
}

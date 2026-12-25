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
}

/** For a payment that nobody has marked as received */
export const OPEN = { receivedAt: null, mayMark: false }

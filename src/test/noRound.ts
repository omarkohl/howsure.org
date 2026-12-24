/** For `Claim.may`, as long as no round waits for people and nobody else takes part */
export const NO_ROUND_WAITS = {
  proposeRound: false,
  addGuests: true,
  changeText: true,
  proposeResult: false,
  answer: false,
  leaveRound: false,
  manageRound: false,
  withdrawRound: false,
  startRound: false,
}

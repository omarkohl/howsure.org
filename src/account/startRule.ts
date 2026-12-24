/**
 * When a wager with invited people starts. Everybody must be able to read it before they send numbers: from then
 * on all see them, and they count. The server does it in `conclude`.
 */
export const WHEN_IT_STARTS =
  'It starts when nobody is missing any more. An invitation that nobody answers stops counting after 7 days, and whoever has invited can start earlier.'

/** The same for a later round: those of the wager who are asked have no time limit. */
const WHEN_A_ROUND_STARTS =
  'It starts when nobody is missing any more, or earlier if whoever has proposed it starts it without the others.'

export const whenItStarts = (round: number, hasInvitations = true) =>
  round === 1
    ? WHEN_IT_STARTS
    : WHEN_A_ROUND_STARTS +
      (hasInvitations ? ' An invitation that nobody answers stops counting after 7 days.' : '')

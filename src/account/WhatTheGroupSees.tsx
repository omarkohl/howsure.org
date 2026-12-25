/** Of a wager, for whoever decides about it */
export default function WhatTheGroupSees({ isSeveral = false }: { isSeveral?: boolean }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
      <li>
        The whole wager, once a round has started: the numbers, notes and amounts of everybody, the
        result, who does not agree to it, and who has paid. Before the start, they see what it is
        about and who has made it, but no numbers. Of a later round that waits, they see only that
        it does.
      </li>
      <li>
        Everybody in {isSeveral ? 'these groups' : 'the group'} can read it, also people who join
        later. What somebody has opened can stay on their device, even if the group does not see it
        any more.
      </li>
      <li>Numbers outside of the bets stay hidden, unless people share these themselves.</li>
    </ul>
  )
}

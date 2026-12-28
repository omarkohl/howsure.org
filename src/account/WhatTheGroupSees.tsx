import { t } from '../i18n'
/** Of a wager, for whoever decides about it */
export default function WhatTheGroupSees({ isSeveral = false }: { isSeveral?: boolean }) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
      <li>
        {t(
          'The whole wager, once it has started: the numbers, notes and amounts of everybody, the result, who does not agree to it, and who has paid. Before the start, they see what it is about and who has made it, but no numbers.'
        )}
      </li>
      <li>
        {isSeveral
          ? t('Everybody in these groups can read it, also people who join later.')
          : t('Everybody in the group can read it, also people who join later.')}{' '}
        {t(
          'What somebody has opened can stay on their device, even if the group does not see it any more.'
        )}
      </li>
      <li>
        {t('Numbers outside of the wagers stay hidden, unless people share these themselves.')}
      </li>
    </ul>
  )
}

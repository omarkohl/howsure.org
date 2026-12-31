import { t } from '../i18n'

/** What anybody with a public link can read, before somebody makes one or agrees to it */
export default function WhatThePublicSees({
  isWager,
  notes,
}: {
  isWager: boolean
  /** Undefined while the user still chooses */
  notes?: boolean
}) {
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
      <li>
        {isWager
          ? t(
              'The text and the details, the numbers and amounts of everybody in the wager, the result, and who has paid. Always the present state.'
            )
          : t(
              'The text and the details, all your numbers with their times, also those that you add later, the result and your score. Always the present state.'
            )}
      </li>
      <li>
        {t(
          'The display names, and the names of guests. Whoever has no display name is only “Person 1”. No usernames, pictures or groups.'
        )}
      </li>
      {isWager && (
        <li>{t('Not the numbers that people have written down outside of the wager.')}</li>
      )}
      {notes === false && <li>{t('Not the notes.')}</li>}
      {notes === true && <li>{t('The notes too.')}</li>}
      <li>
        {t(
          'Where you post the link, a chat shows the text, the names and the last numbers at once. It can keep them, also after the link has ended.'
        )}
      </li>
      <li>{t('Whoever has the link can pass it on, and can keep what they have read.')}</li>
    </ul>
  )
}

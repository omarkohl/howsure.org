import { t } from '../i18n'
/**
 * When a wager with invited people starts. Everybody must be able to read it before they send numbers: from then
 * on all see them, and they count. The server does it in `conclude`.
 */
export const whenItStarts = () =>
  t(
    'It starts when nobody is missing any more. An invitation that nobody answers stops counting after 7 days, and whoever has invited can start earlier.'
  )

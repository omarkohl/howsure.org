import { t } from '../../i18n'

/** A link is for a person, whatever it was made for */
export const takesOver = (name: string) =>
  t('With the link, {name} also takes over all your wagers with a guest of this name.', { name })

import { listOf, plural, t } from '../../i18n'
import { isGuest, type Friend, type Plan } from './people'

/** Why those who are chosen cannot start anything, and what helps. Always there, so that screen readers notice it. */
export default function WhyNot({ plan, people }: { plan: Plan; people: Friend[] }) {
  const names = people.filter(p => !isGuest(p)).map(p => p.name)
  const text =
    plan === 'nobody'
      ? t('Nobody is chosen. Tap yourself for a prediction, and others too for a wager.')
      : plan === 'one'
        ? t('A wager needs two people. Tap yourself or somebody else.')
        : plan === 'accounts'
          ? plural(
              names.length,
              '{names} has an account and bets there. Tap yourself to bet with them.',
              '{names} have accounts and bet there. Tap yourself to bet with them.',
              { names: listOf(names) }
            )
          : ''
  return (
    <p role="status" className="min-h-12 text-gray-900 empty:hidden">
      {text}
    </p>
  )
}

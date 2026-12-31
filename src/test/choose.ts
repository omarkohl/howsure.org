import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

/** The button of a dropdown. A browser names it by the label and what is chosen, jsdom by the label only. */
export const dropdown = (label: string | RegExp) =>
  screen.getByRole('button', {
    name: typeof label === 'string' ? new RegExp(`^${label}( |$)`) : label,
  })

/** As a user does: opens a dropdown and takes an option. */
export async function pick(select: HTMLElement, option: string) {
  await userEvent.click(select)
  await userEvent.click(await screen.findByRole('option', { name: option }))
}

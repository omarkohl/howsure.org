import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { setLanguage } from './i18n'
import Site from './Site'

afterEach(async () => {
  localStorage.clear()
  await setLanguage('en')
})

it('speaks the language that the user chooses in the footer, and says that some pages do not', async () => {
  window.history.replaceState(null, '', '/')
  render(<Site />)
  const footer = () => within(screen.getByRole('contentinfo'))
  await userEvent.click(footer().getByRole('button', { name: 'Deutsch' }))
  expect(await screen.findByRole('heading', { name: /^Wetten sind/ })).toBeVisible()
  expect(screen.getByRole('complementary', { name: 'Wozu das Ganze?' })).toBeVisible()
  expect(footer().getByText('Einige Seiten sind noch auf Englisch.')).toBeVisible()

  await userEvent.click(footer().getByRole('button', { name: 'English' }))
  expect(await screen.findByRole('complementary', { name: 'Why all this?' })).toBeVisible()
  expect(footer().queryByText(/still in English/)).toBeNull()
})

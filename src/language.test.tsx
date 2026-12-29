import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it } from 'vitest'
import { setLanguage } from './i18n'
import Site from './Site'

afterEach(async () => {
  localStorage.clear()
  await setLanguage('en')
})

it('speaks the language that the user chooses in the footer', async () => {
  window.history.replaceState(null, '', '/')
  render(<Site />)
  const footer = () => within(screen.getByRole('contentinfo'))
  await userEvent.selectOptions(footer().getByRole('combobox', { name: 'Language' }), 'Deutsch')
  expect(await screen.findByRole('heading', { name: /^Wetten sind/ })).toBeVisible()
  expect(screen.getByRole('complementary', { name: 'Wozu das Ganze?' })).toBeVisible()

  await userEvent.selectOptions(footer().getByRole('combobox', { name: 'Sprache' }), 'English')
  expect(await screen.findByRole('complementary', { name: 'Why all this?' })).toBeVisible()
})

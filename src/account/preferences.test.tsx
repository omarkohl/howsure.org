import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getSavedAmount } from '../storage/amountPreference'
import { getSavedStakes, saveStakes } from '../storage/stakesPreference'
import {
  logIn,
  ok,
  openMenu,
  OMAR,
  refused,
  sent,
  server,
  startFakeServer,
  visit,
} from '../test/fakeServer'

const PATCH = 'PATCH /api/me'

beforeEach(() => {
  vi.stubGlobal('__ACCOUNTS__', true)
  const stop = startFakeServer()
  logIn()
  server[PATCH] = ok(OMAR)
  return stop
})

afterEach(() => void (document.documentElement.lang = 'en'))

describe('language and stakes', () => {
  it('come from the account', async () => {
    server['GET /api/me'] = ok({ ...OMAR, language: 'de', stakes: 'chf' })
    await visit('/account')
    await waitFor(() => expect(document.documentElement.lang).toBe('de'))
    expect(getSavedStakes()).toBe('chf')
    expect(sent(PATCH)).toEqual([])
  })

  it('come with how somebody likes to use the app, also if it was another way here', async () => {
    localStorage.setItem('howsure.startsWithTable', 'on') // from another account
    server['GET /api/me'] = ok({ ...OMAR, amount: 750, shortcuts: true, startsWithTable: false })
    await visit('/account')
    await waitFor(() =>
      expect(screen.getByRole('checkbox', { name: /^Use keyboard shortcuts/ })).toBeChecked()
    )
    expect(screen.getByRole('checkbox', { name: /^Start with the table/ })).not.toBeChecked()
    expect(getSavedAmount()).toBe(750)
    await userEvent.click(screen.getByRole('checkbox', { name: /^Start with the table/ }))
    await waitFor(() => expect(sent(PATCH)).toEqual([{ startsWithTable: true }]))
  })

  it('come with how days are written, and one can choose that', async () => {
    server['GET /api/me'] = ok({ ...OMAR, dateFormat: 'DD/MM/YYYY' })
    await visit('/account')
    const choice = await screen.findByRole('combobox', { name: 'How days are written' })
    await waitFor(() => expect(choice).toHaveValue('DD/MM/YYYY'))
    await userEvent.selectOptions(choice, '31.12.2026')
    await userEvent.selectOptions(choice, 'Automatic')
    await waitFor(() => expect(sent(PATCH)).toContainEqual({ dateFormat: 'auto' }))
  })

  it('go to the account when somebody chooses them', async () => {
    await visit('/account')
    await openMenu()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'Deutsch')
    await waitFor(() => expect(sent(PATCH)).toEqual([{ language: 'de' }]))
    saveStakes('eur')
    await waitFor(() => expect(sent(PATCH)).toEqual([{ language: 'de' }, { stakes: 'eur' }]))
  })

  it('go there later if the server did not get them, and win over older ones', async () => {
    server[PATCH] = refused(500, 'internal')
    saveStakes('eur')
    server[PATCH] = ok(OMAR)
    server['GET /api/me'] = ok({ ...OMAR, stakes: 'usd' })
    await visit('/account')
    await waitFor(() => expect(sent(PATCH)).toEqual([{ stakes: 'eur' }]))
    expect(getSavedStakes()).toBe('eur')
  })

  it('tell a new account the language of the browser, for its mails', async () => {
    server['GET /api/me'] = ok({ ...OMAR, language: null })
    await visit('/account')
    await waitFor(() => expect(sent(PATCH)).toEqual([{ language: 'en' }]))
  })
})

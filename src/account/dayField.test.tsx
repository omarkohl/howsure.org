import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  heading,
  logIn,
  ok,
  OMAR,
  refused,
  sent,
  server,
  startFakeServer,
  visit,
} from '../test/fakeServer'
import { formatDay, formatTime } from './claims'
import { addDays, daysFromNow } from './days'

beforeEach(() => {
  const stop = startFakeServer()
  logIn()
  return stop
})

const day = () => screen.getByLabelText('When do you expect the result? (optional)')
const button = (name: string) => screen.getByRole('button', { name })

describe('the buttons beside a day', () => {
  it('go from the day in the field', async () => {
    await visit('/new')
    await heading('What do you think will happen?')
    fireEvent.change(day(), { target: { value: '2198-12-31' } })
    await userEvent.click(button('1 day later'))
    expect(day()).toHaveValue('2199-01-01')
    await userEvent.click(button('7 days later'))
    expect(day()).toHaveValue('2199-01-08')
    await userEvent.click(button('7 days earlier'))
    await userEvent.click(button('1 day earlier'))
    expect(day()).toHaveValue('2198-12-31')
  })

  it('start from today if there is none', async () => {
    await visit('/new')
    await heading('What do you think will happen?')
    await userEvent.click(button('1 day later'))
    expect(day()).toHaveValue(daysFromNow(1))
  })
})

describe('the day of a number', () => {
  const claim = () => screen.findByRole('textbox', { name: 'Claim' })
  const from = () => screen.getByLabelText('Day of your number')
  const posted = () => sent('POST /api/claims')

  beforeEach(() => {
    server['POST /api/claims'] = refused(400, 'invalid_input') // what is sent is enough here
  })

  it('is today without a word', async () => {
    await visit('/new')
    await userEvent.type(await claim(), 'It rains')
    await userEvent.click(button('Save'))
    await waitFor(() => expect(posted()).toHaveLength(1))
    expect(posted()[0]).not.toHaveProperty('madeAt')
  })

  it('can be long ago, but not in the future', async () => {
    await visit('/new')
    await userEvent.type(await claim(), 'It rains')
    await userEvent.click(button('Another day'))
    fireEvent.change(from(), { target: { value: daysFromNow(1) } })
    await userEvent.click(button('Save'))
    expect(await screen.findByRole('alert')).toBeVisible()
    expect(posted()).toEqual([])

    fireEvent.change(from(), { target: { value: daysFromNow(-180) } })
    await userEvent.click(button('Save'))
    await waitFor(() => expect(posted()).toHaveLength(1))
    expect(posted()[0]).toMatchObject({ madeAt: Date.parse(`${daysFromNow(-180)}T12:00Z`) / 1000 })
  })
})

describe('with a format of the user', () => {
  beforeEach(() => {
    localStorage.setItem('howsure.dateFormat', 'DD.MM.YYYY')
    server['GET /api/me'] = ok({ ...OMAR, dateFormat: 'DD.MM.YYYY' })
  })

  it('a day is typed and shown in it', async () => {
    await visit('/new')
    await heading('What do you think will happen?')
    await userEvent.type(day(), '1.2.2199')
    expect(day()).toHaveValue('1.2.2199')
    await userEvent.click(button('1 day later'))
    expect(day()).toHaveValue('02.02.2199')
    await userEvent.type(day(), '{Backspace}8')
    await userEvent.tab()
    expect(day()).toHaveValue('02.02.2198')
    await userEvent.click(button('No idea'))
    expect(day()).toHaveValue('')
  })

  it('says if it is no day, and keeps it', async () => {
    await visit('/new')
    await heading('What do you think will happen?')
    await userEvent.type(day(), '31.2.2199')
    expect(screen.queryByRole('alert')).toBeNull()
    await userEvent.tab()
    expect(screen.getByRole('alert')).toHaveTextContent('Write it like 31.12.2026.')
    expect(day()).toHaveValue('31.2.2199')
    await userEvent.type(day(), '{Home}{Delete}{Delete}28')
    await userEvent.tab()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(day()).toHaveValue('28.02.2199')
  })

  it('texts have it too', () => {
    expect(formatDay('2026-12-31')).toBe('31.12.2026')
    expect(formatTime(new Date(2026, 11, 31, 9, 5).getTime() / 1000)).toBe('31.12.2026, 09:05')
  })
})

it('counts days over the end of a month and a leap day', () => {
  expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
  expect(addDays('2028-03-01', -1)).toBe('2028-02-29')
  expect(addDays('2026-10-24', 7)).toBe('2026-10-31')
  expect(addDays('9999-12-31', 1)).toBe('9999-12-31')
  expect(addDays('12345-01-01', 1)).toBe('12345-01-01')
})

it('explains when the reminder comes', async () => {
  await visit('/new')
  await heading('What do you think will happen?')
  await userEvent.click(button('Help: When does the reminder come?'))
  const help = within(await screen.findByRole('dialog', { name: 'When does the reminder come?' }))
  expect(help.getByText(/On the day itself, not after it/)).toBeVisible()
  expect(help.getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/account')
})

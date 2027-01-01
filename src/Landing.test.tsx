import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Landing from './Landing'
import Site from './Site'

const main = () => within(screen.getByRole('main'))
const questions = () => within(screen.getByRole('region', { name: 'Predictions for 2027' }))

describe('the start page for visitors', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.replaceState(null, '', '/')
  })
  afterEach(() => vi.unstubAllGlobals())

  it('offers the tools as a try without an account', () => {
    render(<Site />)
    expect(
      main().getByRole('heading', { level: 2, name: 'Try it without an account' })
    ).toBeVisible()
  })

  it('does not offer an account where the build has none', () => {
    render(<Site />)
    expect(main().queryByRole('link', { name: 'Start with friends' })).not.toBeInTheDocument()
  })

  it('leads to the login where there are accounts', () => {
    vi.stubGlobal('__ACCOUNTS__', true)
    render(<Landing />)
    expect(screen.getByRole('link', { name: 'Start with friends' })).toHaveAttribute(
      'href',
      '/login'
    )
  })

  it('shows a finished wager as an example', async () => {
    render(<Site />)
    await userEvent.click(main().getByRole('link', { name: 'See a finished example' }))
    expect(window.location.pathname).toBe('/wager')
    expect(screen.getByText('It rains on Saturday')).toBeInTheDocument()
    const params = new URLSearchParams(window.location.hash.slice(1))
    expect(params.get('s')).toBe('cookies')
    expect(params.get('r')).toBe('0')
  })

  it('has ten questions about 2027', () => {
    render(<Site />)
    expect(questions().getAllByRole('link')).toHaveLength(10)
  })

  it('opens a question about 2027 as a wager for cookies, with its rule', async () => {
    render(<Site />)
    await userEvent.click(
      questions().getByRole('link', { name: '2027 will be the warmest year on record' })
    )
    expect(window.location.pathname).toBe('/wager')
    const params = new URLSearchParams(window.location.hash.slice(1))
    expect(params.get('c')).toBe('2027 will be the warmest year on record')
    expect(params.get('d')).toMatch(/Copernicus/)
    expect(params.get('s')).toBe('cookies')
    expect(params.get('r')).toBeNull()
  })
})

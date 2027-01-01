import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import Decimal from 'decimal.js'
import { buildHandoff } from './domain/elicitation/handoff'
import { bandBetween } from './domain/elicitation/logOdds'
import { encodeWagerToHash } from './storage/urlHash'

const STAKES_STORAGE_KEY = 'howsure.stakes'

describe('App', () => {
  it('renders the header', () => {
    render(<App />)
    expect(screen.getByText('Wager Calculator')).toBeInTheDocument()
    expect(screen.getByText('Betting is a tax on bullshit')).toBeInTheDocument()
  })

  it('renders action buttons', () => {
    render(<App />)
    // Buttons appear twice (top and bottom of form)
    const resetButtons = screen.getAllByRole('button', { name: /Reset/ })
    const shareButtons = screen.getAllByRole('button', { name: /Share/ })
    expect(resetButtons.length).toBeGreaterThanOrEqual(1)
    expect(shareButtons.length).toBeGreaterThanOrEqual(1)
  })

  it('exposes each form section as a level 2 heading for screen reader navigation', () => {
    render(<App />)
    for (const name of [
      'What do you think will happen?',
      'What is at stake?',
      'Who takes part',
      'Resolution',
    ]) {
      expect(screen.getByRole('heading', { name, level: 2 })).toBeVisible()
    }
  })

  describe('handoff from the elicitation', () => {
    const handedOver = () => {
      const { wager } = buildHandoff({
        claim: 'The bridge opens',
        criteria: 'By noon',
        currency: 'eur',
        probability: new Decimal(0.55),
        band: bandBetween(0.45, 0.62),
      })
      window.history.replaceState(
        { provenance: '45–62% from elicitation' },
        '',
        `/wager${encodeWagerToHash(wager)}`
      )
    }

    it("shows the provenance next to the first participant's numbers", () => {
      handedOver()
      render(<App />)
      expect(screen.getByText('45–62% from elicitation')).toBeInTheDocument()
      expect(screen.getByRole('textbox', { name: 'Claim' })).toHaveValue('The bridge opens')
    })

    it('stops showing it once those numbers change', async () => {
      handedOver()
      render(<App />)
      const yes = screen.getAllByRole('spinbutton', { name: /probability for Yes/ })[0]
      await userEvent.clear(yes)
      await userEvent.type(yes, '70')
      await userEvent.tab()
      expect(screen.queryByText('45–62% from elicitation')).not.toBeInTheDocument()
    })

    it('does not come back when the numbers are typed back to the handed-over values', async () => {
      handedOver()
      render(<App />)
      const yes = screen.getAllByRole('spinbutton', { name: /probability for Yes/ })[0]
      await userEvent.clear(yes)
      await userEvent.type(yes, '70')
      await userEvent.tab()
      expect(screen.queryByText('45–62% from elicitation')).not.toBeInTheDocument()
      await userEvent.clear(yes)
      await userEvent.type(yes, '55')
      await userEvent.tab()
      expect(yes).toHaveDisplayValue(/55/)
      expect(screen.queryByText('45–62% from elicitation')).not.toBeInTheDocument()
    })

    it('is not there without a handoff', () => {
      window.history.replaceState(null, '', '/wager')
      render(<App />)
      expect(screen.queryByText(/from elicitation/)).not.toBeInTheDocument()
    })
  })

  it('autofocuses claim field when loading without URL state', () => {
    // Explicitly ensure no hash
    window.history.replaceState(null, '', window.location.pathname)

    render(<App />)
    const claimField = screen.getByRole('textbox', { name: 'Claim' })
    expect(claimField).toHaveFocus()
  })

  it('auto-distributes untouched probabilities when a new outcome is added', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', window.location.pathname)

    render(<App />)

    // One slider for each person is enough for two outcomes
    expect(screen.getAllByRole('slider')).toHaveLength(2)
    fireEvent.change(screen.getAllByRole('slider')[0], { target: { value: '70' } })

    await user.click(screen.getByText('Other outcomes, details'))
    await user.click(screen.getByRole('button', { name: /add outcome/i }))
    await waitFor(() => expect(screen.getAllByRole('slider')).toHaveLength(6))

    // Check that the untouched prediction (Artem's second outcome) was redistributed
    // Artem: touched first outcome (should stay touched), untouched second + new third should auto-distribute
    const allSliders = screen.getAllByRole('slider')
    const artemSliders = allSliders.slice(0, 3) // First 3 sliders are Artem's

    // The second and third outcomes should have equal probabilities (auto-distributed)
    const secondValue = parseFloat(artemSliders[1].getAttribute('value') || '0')
    const thirdValue = parseFloat(artemSliders[2].getAttribute('value') || '0')

    // Allow for small floating point differences
    expect(Math.abs(secondValue - thirdValue)).toBeLessThan(1)
    expect(secondValue).toBeGreaterThan(0)
  })
})

describe('App - Stakes LocalStorage', () => {
  beforeEach(() => {
    // Clear localStorage and URL before each test
    localStorage.clear()
    // Explicitly clear the hash - pathname alone doesn't always work in jsdom
    window.location.hash = ''
    window.history.replaceState(null, '', window.location.pathname)
  })

  it('saves actively selected stakes to localStorage', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Open stakes selector (find the button by aria-label)
    const stakesButton = screen.getByRole('button', { name: /^Stakes:/ })
    expect(stakesButton).toHaveTextContent('Cookies')
    await user.click(stakesButton)

    // Select a different currency (Euro) - use findByText pattern that works with HeadlessUI
    const euroOption = await screen.findByText('EUR (€)')
    await user.click(euroOption)

    // Wait for localStorage to be updated (debounced 400ms)
    await waitFor(
      () => {
        expect(localStorage.getItem(STAKES_STORAGE_KEY)).toBe('eur')
      },
      { timeout: 1000 }
    )
  })

  it('does NOT save stakes when loading from URL', async () => {
    // Set up URL with GBP stakes
    window.history.replaceState(
      null,
      '',
      '#v=2&c=Test%20Claim&s=gbp&pn=Alice,Bob&pb=100,100&on=Yes,No&op=50,50&pr=50,50;50,50'
    )

    render(<App />)

    // Verify GBP is displayed
    const stakesButton = screen.getByRole('button', { name: /^Stakes:/ })
    expect(stakesButton).toHaveTextContent('GBP (£)')

    // Wait a bit to ensure localStorage would have been set if it was going to be
    await new Promise(resolve => setTimeout(resolve, 500))

    // Verify localStorage was NOT updated
    expect(localStorage.getItem(STAKES_STORAGE_KEY)).toBeNull()
  })

  it('restores stakes from localStorage on reset when no URL state', async () => {
    const user = userEvent.setup()

    // Start with a saved preference
    localStorage.setItem(STAKES_STORAGE_KEY, 'eur')

    render(<App />)

    // Should load with Euro from localStorage
    let stakesButton = screen.getByRole('button', { name: /^Stakes:/ })
    expect(stakesButton).toHaveTextContent('EUR (€)')

    // Change to a different stakes
    await user.click(stakesButton)
    const gbpOption = await screen.findByText('GBP (£)')
    await user.click(gbpOption)

    // Wait for localStorage to update (real users take time, debounce is 400ms)
    await waitFor(
      () => {
        expect(localStorage.getItem(STAKES_STORAGE_KEY)).toBe('gbp')
      },
      { timeout: 1000 }
    )

    // Click reset button
    const resetButton = screen.getAllByRole('button', { name: /Reset/i })[0]
    await user.click(resetButton)

    // Confirm the reset in the dialog
    const confirmButton = await screen.findByRole('button', { name: /^Reset$/i })
    await user.click(confirmButton)

    // After reset, should restore from localStorage (which now has 'gbp')
    await waitFor(() => {
      stakesButton = screen.getByRole('button', { name: /^Stakes:/ })
      expect(stakesButton).toHaveTextContent('GBP (£)')
    })
  })

  it('uses localStorage preference when opening new session without URL', () => {
    // Simulate saved preference
    localStorage.setItem(STAKES_STORAGE_KEY, 'jpy')

    render(<App />)

    // Should load with Japanese Yen from localStorage
    const stakesButton = screen.getByRole('button', { name: /^Stakes:/ })
    expect(stakesButton).toHaveTextContent('JPY (¥)')
  })

  it('prioritizes URL stakes over localStorage but does not update localStorage', () => {
    // Set localStorage preference
    localStorage.setItem(STAKES_STORAGE_KEY, 'eur')

    // Set URL with different stakes
    window.history.replaceState(
      null,
      '',
      '#v=2&c=Test%20Claim&s=gbp&pn=Alice,Bob&pb=100,100&on=Yes,No&op=50,50&pr=50,50;50,50'
    )

    render(<App />)

    // Should display GBP from URL (URL has priority)
    const stakesButton = screen.getByRole('button', { name: /^Stakes:/ })
    expect(stakesButton).toHaveTextContent('GBP (£)')

    // localStorage should still have EUR (not updated to GBP)
    expect(localStorage.getItem(STAKES_STORAGE_KEY)).toBe('eur')
  })

  it('updates localStorage when user changes stakes after viewing URL with different stakes', async () => {
    const user = userEvent.setup()

    // Set localStorage preference
    localStorage.setItem(STAKES_STORAGE_KEY, 'eur')

    // Load URL with GBP
    window.history.replaceState(
      null,
      '',
      '#v=2&c=Test%20Claim&s=gbp&pn=Alice,Bob&pb=100,100&on=Yes,No&op=50,50&pr=50,50;50,50'
    )

    render(<App />)

    // Verify GBP is displayed
    const stakesButton = screen.getByRole('button', { name: /^Stakes:/ })
    expect(stakesButton).toHaveTextContent('GBP (£)')

    // Now user actively changes to USD
    await user.click(stakesButton)
    const usdOption = await screen.findByText('USD ($)')
    await user.click(usdOption)

    // Wait for localStorage to update
    await waitFor(
      () => {
        expect(localStorage.getItem(STAKES_STORAGE_KEY)).toBe('usd')
      },
      { timeout: 1000 }
    )
  })

  describe('document title', () => {
    it('uses the claim as the page title so tabs and bookmarks are identifiable', () => {
      window.history.replaceState(null, '', '#v=2&c=Will+it+rain+tomorrow%3F')
      render(<App />)
      expect(document.title).toBe('Will it rain tomorrow? – Wager Calculator')
    })

    it('falls back to the app name when there is no claim', () => {
      window.history.replaceState(null, '', window.location.pathname)
      render(<App />)
      expect(document.title).toBe('Wager Calculator')
    })
  })

  describe('a link from somebody else', () => {
    const HINT = 'Add your name and your number, then share the link with the others.'

    it('shows its details at once, with the other outcomes still closed', () => {
      window.history.replaceState(null, '', '#v=2&c=Rain&d=At+noon')
      render(<App />)
      expect(screen.getByRole('textbox', { name: /^Details/ })).toBeVisible()
      expect(screen.getByRole('button', { name: 'Add Outcome', hidden: true })).not.toBeVisible()
    })

    it('asks for a number while somebody has none', () => {
      window.history.replaceState(null, '', '#v=2&c=Rain&pn=Bo,&ol=,&pp=80,,,')
      render(<App />)
      expect(screen.getByText(HINT)).toBeVisible()
    })

    it('does not ask once all have one', () => {
      window.history.replaceState(null, '', '#v=2&c=Rain&pn=Bo,Al&ol=,&pp=80,,40,')
      render(<App />)
      expect(screen.queryByText(HINT)).not.toBeInTheDocument()
    })

    it('goes on asking while somebody types, so that the field does not move', async () => {
      window.history.replaceState(null, '', '#v=2&c=Rain&pn=Bo,Al&ol=,&pp=80,,,')
      render(<App />)
      const field = screen.getByRole('spinbutton', { name: 'Al probability for Yes' })
      await userEvent.type(field, '4')
      expect(screen.getByText(HINT)).toBeVisible()
    })

    it('does not ask whoever brings a number from "How sure are you?"', () => {
      const state = { provenance: '75–85% from elicitation' }
      window.history.replaceState(state, '', '#v=2&c=Rain&pn=,&ol=,&pp=80,20,,')
      render(<App />)
      expect(screen.queryByText(HINT)).not.toBeInTheDocument()
    })

    it.each(['', '#v=2&s=cookies&pn=,&pb=,&ol=,'])(
      'does not ask whoever starts with an empty calculator (%s)',
      hash => {
        window.history.replaceState(null, '', window.location.pathname + hash)
        render(<App />)
        expect(screen.queryByText(HINT)).not.toBeInTheDocument()
      }
    )
  })

  describe('share', () => {
    const originalShare = navigator.share
    const originalClipboard = navigator.clipboard
    const originalMatchMedia = window.matchMedia

    afterEach(() => {
      Object.defineProperty(navigator, 'share', { value: originalShare, configurable: true })
      Object.defineProperty(navigator, 'clipboard', {
        value: originalClipboard,
        configurable: true,
      })
      window.matchMedia = originalMatchMedia
    })

    it('opens the native share sheet on touch devices', async () => {
      const user = userEvent.setup()
      const share = vi.fn().mockResolvedValue(undefined)
      const writeText = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'share', { value: share, configurable: true })
      Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
      window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof matchMedia
      window.history.replaceState(null, '', '#v=2&c=Rain+tomorrow')

      render(<App />)
      await user.click(screen.getAllByRole('button', { name: /Share/ })[0])

      expect(share).toHaveBeenCalledWith(
        expect.objectContaining({ url: expect.stringContaining('#v=2&c=Rain+tomorrow') })
      )
      expect(writeText).not.toHaveBeenCalled()
    })

    it('copies the URL to the clipboard on non-touch devices and announces it', async () => {
      const user = userEvent.setup()
      const share = vi.fn().mockResolvedValue(undefined)
      const writeText = vi.fn().mockResolvedValue(undefined)
      Object.defineProperty(navigator, 'share', { value: share, configurable: true })
      Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
      window.matchMedia = vi
        .fn()
        .mockReturnValue({ matches: false }) as unknown as typeof matchMedia
      window.history.replaceState(null, '', '#v=2&c=Rain+tomorrow')

      render(<App />)
      await user.click(screen.getAllByRole('button', { name: /Share/ })[0])

      expect(share).not.toHaveBeenCalled()
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining('#v=2&c=Rain+tomorrow'))
      expect(await screen.findByRole('status')).toHaveTextContent(/copied/i)
    })

    it('tells the user when copying fails', async () => {
      const user = userEvent.setup()
      Object.defineProperty(navigator, 'share', { value: undefined, configurable: true })
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
        configurable: true,
      })
      window.history.replaceState(null, '', window.location.pathname)

      render(<App />)
      await user.click(screen.getAllByRole('button', { name: /Share/ })[0])

      expect(await screen.findByRole('status')).toHaveTextContent(/address bar/i)
    })
  })
})

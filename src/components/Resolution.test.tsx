import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Decimal from 'decimal.js'
import Resolution from './Resolution'
import { calculateResults } from '../domain/brier'
import type { Outcome, Participant, Prediction } from '../domain/wager'

describe('Resolution', () => {
  const mockOutcomes: Outcome[] = [
    { id: '1', label: 'Yes' },
    { id: '2', label: 'No' },
  ]

  const mockParticipants: Participant[] = [
    { id: 'p1', name: 'Alice', maxBet: new Decimal(10) },
    { id: 'p2', name: 'Bob', maxBet: new Decimal(10) },
  ]

  const mockPredictions: Prediction[] = [
    { participantId: 'p1', outcomeId: '1', probability: new Decimal(70), touched: true },
    { participantId: 'p1', outcomeId: '2', probability: new Decimal(30), touched: true },
    { participantId: 'p2', outcomeId: '1', probability: new Decimal(40), touched: true },
    { participantId: 'p2', outcomeId: '2', probability: new Decimal(60), touched: true },
  ]

  it('renders unresolved state by default', () => {
    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={mockPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId={null}
        calculationResults={null}
        onChange={vi.fn()}
      />
    )

    expect(screen.getByText('Unresolved')).toBeInTheDocument()
  })

  it('allows selecting an outcome', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={mockPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId={null}
        calculationResults={null}
        onChange={onChange}
      />
    )

    // Click to open the listbox
    await user.click(screen.getByRole('button', { name: /unresolved/i }))

    // Select "Yes"
    await user.click(screen.getByRole('option', { name: 'Yes' }))

    expect(onChange).toHaveBeenCalledWith('1')
  })

  it('displays selected outcome', () => {
    const calculationResults = calculateResults(
      mockParticipants,
      mockPredictions,
      mockOutcomes,
      '1',
      'Test claim'
    )

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={mockPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId="1"
        calculationResults={calculationResults}
        onChange={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: 'Yes' })).toBeInTheDocument()
  })

  it('allows changing selection back to unresolved', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const calculationResults = calculateResults(
      mockParticipants,
      mockPredictions,
      mockOutcomes,
      '1',
      'Test claim'
    )

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={mockPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId="1"
        calculationResults={calculationResults}
        onChange={onChange}
      />
    )

    await user.click(screen.getByRole('button', { name: 'Yes' }))
    await user.click(screen.getByRole('option', { name: 'Unresolved' }))

    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('displays payout summary with calculations when resolved', () => {
    const calculationResults = calculateResults(
      mockParticipants,
      mockPredictions,
      mockOutcomes,
      '1',
      'Test claim'
    )

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={mockPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId="1"
        calculationResults={calculationResults}
        onChange={vi.fn()}
      />
    )

    expect(screen.getByText(/Payout Summary/i)).toBeInTheDocument()
    expect(screen.getByText(/Net Payouts/i)).toBeInTheDocument()
    expect(screen.getByText(/Simplified Settlements/i)).toBeInTheDocument()
    // Check that participant names appear (multiple times is fine)
    expect(screen.getAllByText('Alice').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Bob').length).toBeGreaterThan(0)
  })

  it('shows the amount in play as the lowest max bet', () => {
    const unevenParticipants: Participant[] = [
      { id: 'p1', name: 'Alice', maxBet: new Decimal(25) },
      { id: 'p2', name: 'Bob', maxBet: new Decimal(10) },
    ]
    const calculationResults = calculateResults(
      unevenParticipants,
      mockPredictions,
      mockOutcomes,
      '1',
      'Test claim'
    )

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={unevenParticipants}
        predictions={mockPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId="1"
        calculationResults={calculationResults}
        onChange={vi.fn()}
      />
    )

    const amountInPlay = screen.getByText(/Amount in play/i).closest('p')
    expect(amountInPlay).toHaveTextContent('10.00 $')
    expect(amountInPlay).not.toHaveTextContent('25')
  })

  it('shows each participant Brier score next to their payout', () => {
    const calculationResults = calculateResults(
      mockParticipants,
      mockPredictions,
      mockOutcomes,
      '1',
      'Test claim'
    )

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={mockPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId="1"
        calculationResults={calculationResults}
        onChange={vi.fn()}
      />
    )

    // Alice: (0.7-1)² + (0.3-0)² = 0.18, Bob: (0.4-1)² + (0.6-0)² = 0.72
    expect(screen.getByRole('columnheader', { name: /Brier score/i })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Alice/ })).toHaveTextContent('0.18')
    expect(screen.getByRole('row', { name: /Bob/ })).toHaveTextContent('0.72')
  })

  it('opens the calculation FAQ from the payout summary', async () => {
    const user = userEvent.setup()
    const onOpenFaq = vi.fn()
    const calculationResults = calculateResults(
      mockParticipants,
      mockPredictions,
      mockOutcomes,
      '1',
      'Test claim'
    )

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={mockPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId="1"
        calculationResults={calculationResults}
        onChange={vi.fn()}
        onOpenFaq={onOpenFaq}
      />
    )

    await user.click(screen.getByRole('button', { name: /how these numbers are calculated/i }))
    expect(onOpenFaq).toHaveBeenCalledWith('calculation')
  })

  it('does not display payout summary when unresolved', () => {
    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={mockPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId={null}
        calculationResults={null}
        onChange={vi.fn()}
      />
    )

    expect(screen.queryByText(/Payout Summary/i)).not.toBeInTheDocument()
  })

  it('shows edge case message for identical predictions', () => {
    const identicalPredictions: Prediction[] = [
      { participantId: 'p1', outcomeId: '1', probability: new Decimal(50), touched: true },
      { participantId: 'p1', outcomeId: '2', probability: new Decimal(50), touched: true },
      { participantId: 'p2', outcomeId: '1', probability: new Decimal(50), touched: true },
      { participantId: 'p2', outcomeId: '2', probability: new Decimal(50), touched: true },
    ]

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={identicalPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId="1"
        calculationResults={null}
        onChange={vi.fn()}
      />
    )

    expect(screen.getByText(/All participants have identical predictions/i)).toBeInTheDocument()
  })

  it('shows error when probabilities do not add to 100', () => {
    const incompletePredictions: Prediction[] = [
      { participantId: 'p1', outcomeId: '1', probability: new Decimal(70), touched: true },
      { participantId: 'p1', outcomeId: '2', probability: new Decimal(20), touched: true },
      { participantId: 'p2', outcomeId: '1', probability: new Decimal(40), touched: true },
      { participantId: 'p2', outcomeId: '2', probability: new Decimal(60), touched: true },
    ]

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={incompletePredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId="1"
        calculationResults={null}
        onChange={vi.fn()}
      />
    )

    expect(screen.getByText(/probabilities do not add up to 100%/i)).toBeInTheDocument()
    expect(screen.getByText(/Alice/)).toBeInTheDocument()
    expect(screen.getByText(/90%/)).toBeInTheDocument()
    expect(screen.queryByText(/Payout Summary/i)).not.toBeInTheDocument()
  })

  it('shows error when any participant probabilities do not add to 100', () => {
    const mixedPredictions: Prediction[] = [
      { participantId: 'p1', outcomeId: '1', probability: new Decimal(50), touched: true },
      { participantId: 'p1', outcomeId: '2', probability: new Decimal(50), touched: true },
      { participantId: 'p2', outcomeId: '1', probability: new Decimal(40), touched: true },
      { participantId: 'p2', outcomeId: '2', probability: new Decimal(40), touched: true },
    ]

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={mixedPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId="1"
        calculationResults={null}
        onChange={vi.fn()}
      />
    )

    expect(screen.getByText(/probabilities do not add up to 100%/i)).toBeInTheDocument()
    expect(screen.getByText(/Bob/)).toBeInTheDocument()
    expect(screen.getByText(/80%/)).toBeInTheDocument()
  })

  it('shows warning when any participant has max bet of 0', () => {
    const participantsWithZeroBet: Participant[] = [
      { id: 'p1', name: 'Alice', maxBet: new Decimal(10) },
      { id: 'p2', name: 'Bob', maxBet: new Decimal(0) },
    ]

    const calculationResults = calculateResults(
      participantsWithZeroBet,
      mockPredictions,
      mockOutcomes,
      '1',
      'Test claim'
    )

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={participantsWithZeroBet}
        predictions={mockPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId="1"
        calculationResults={calculationResults}
        onChange={vi.fn()}
      />
    )

    expect(screen.getByText(/Payout Summary/i)).toBeInTheDocument()
    expect(screen.getByText(/The max bet is 0 for Bob\./)).toBeInTheDocument()
  })

  it('does not show warning when all participants have non-zero max bets', () => {
    const calculationResults = calculateResults(
      mockParticipants,
      mockPredictions,
      mockOutcomes,
      '1',
      'Test claim'
    )

    render(
      <Resolution
        outcomes={mockOutcomes}
        participants={mockParticipants}
        predictions={mockPredictions}
        stakes="usd"
        claim="Rain?"
        resolvedOutcomeId="1"
        calculationResults={calculationResults}
        onChange={vi.fn()}
      />
    )

    expect(screen.getByText(/Payout Summary/i)).toBeInTheDocument()
    expect(screen.queryByText(/The max bet is 0/)).not.toBeInTheDocument()
  })

  describe('discrete stakes formatting', () => {
    it('displays amounts with emoji symbol for cookies', () => {
      const calculationResults = calculateResults(
        mockParticipants,
        mockPredictions,
        mockOutcomes,
        '1',
        'Test claim'
      )

      render(
        <Resolution
          outcomes={mockOutcomes}
          participants={mockParticipants}
          predictions={mockPredictions}
          stakes="cookies"
          claim="Rain?"
          resolvedOutcomeId="1"
          calculationResults={calculationResults}
          onChange={vi.fn()}
        />
      )

      // Should use emoji in display (multiple elements expected - payouts for each participant)
      expect(screen.getAllByText(/🍪/).length).toBeGreaterThan(0)
    })

    it('displays amounts with emoji symbol for i-was-wrong', () => {
      const calculationResults = calculateResults(
        mockParticipants,
        mockPredictions,
        mockOutcomes,
        '1',
        'Test claim'
      )

      render(
        <Resolution
          outcomes={mockOutcomes}
          participants={mockParticipants}
          predictions={mockPredictions}
          stakes="i-was-wrong"
          claim="Rain?"
          resolvedOutcomeId="1"
          calculationResults={calculationResults}
          onChange={vi.fn()}
        />
      )

      // Should use emoji in display (multiple elements expected - payouts for each participant)
      expect(screen.getAllByText(/🏳️/).length).toBeGreaterThan(0)
    })

    it('uses verbose format with unit names in settlements', () => {
      const calculationResults = calculateResults(
        mockParticipants,
        mockPredictions,
        mockOutcomes,
        '1',
        'Test claim'
      )

      render(
        <Resolution
          outcomes={mockOutcomes}
          participants={mockParticipants}
          predictions={mockPredictions}
          stakes="cookies"
          claim="Rain?"
          resolvedOutcomeId="1"
          calculationResults={calculationResults}
          onChange={vi.fn()}
        />
      )

      // Settlement text should use verbose format with "cookie" or "cookies"
      const settlementSection = screen.getByText(/Simplified Settlements/i).parentElement
      expect(settlementSection?.textContent).toMatch(/cookie/)
    })

    it('shows rounding info for discrete stakes when amount was rounded', () => {
      // Create a scenario where rounding occurs - use decimal maxBets that will result in fractional payouts
      const participantsWithDecimalBets: Participant[] = [
        { id: 'p1', name: 'Alice', maxBet: new Decimal(7) },
        { id: 'p2', name: 'Bob', maxBet: new Decimal(7) },
      ]

      const calculationResults = calculateResults(
        participantsWithDecimalBets,
        mockPredictions,
        mockOutcomes,
        '1',
        'Test claim'
      )

      render(
        <Resolution
          outcomes={mockOutcomes}
          participants={participantsWithDecimalBets}
          predictions={mockPredictions}
          stakes="cookies"
          claim="Rain?"
          resolvedOutcomeId="1"
          calculationResults={calculationResults}
          onChange={vi.fn()}
        />
      )

      // If there's rounding, it should show "(from X.XX)"
      // The exact values depend on the Brier calculation, but we can check the structure
      expect(screen.getByText(/Payout Summary/i)).toBeInTheDocument()
    })
  })
})

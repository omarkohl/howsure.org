import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Decimal from 'decimal.js'
import PersonNumbers from './PersonNumbers'
import type { Participant, Outcome, Prediction } from '../domain/wager'

describe('PersonNumbers', () => {
  const participants: Participant[] = [
    { id: 'p1', name: 'Alice', maxBet: new Decimal(100) },
    { id: 'p2', name: 'Bob', maxBet: new Decimal(50) },
  ]

  const outcomes: Outcome[] = [
    { id: 'o1', label: 'Yes' },
    { id: 'o2', label: 'No' },
  ]

  it('goes from number to number with Tab, without the sliders', async () => {
    render(
      <PersonNumbers
        participant={participants[0]}
        outcomes={outcomes}
        predictions={[]}
        onChange={vi.fn()}
      />
    )
    const [first, second] = screen.getAllByRole('spinbutton')
    await userEvent.click(first)
    await userEvent.tab()
    expect(second).toHaveFocus()
  })

  it('updates prediction when slider is moved', async () => {
    const user = userEvent.setup()
    let currentPredictions: Prediction[] = [
      { participantId: 'p1', outcomeId: 'o1', probability: new Decimal(50), touched: false },
      { participantId: 'p1', outcomeId: 'o2', probability: new Decimal(50), touched: false },
    ]

    const onChange = vi.fn(newPredictions => {
      currentPredictions = newPredictions
    })

    const { rerender } = render(
      <PersonNumbers
        participant={participants[0]}
        outcomes={outcomes}
        predictions={currentPredictions}
        onChange={onChange}
      />
    )

    const slider = screen.getAllByRole('slider')[0]
    await user.pointer({ keys: '[MouseLeft]', target: slider })
    slider.setAttribute('value', '75')
    slider.dispatchEvent(new Event('change', { bubbles: true }))

    rerender(
      <PersonNumbers
        participant={participants[0]}
        outcomes={outcomes}
        predictions={currentPredictions}
        onChange={onChange}
      />
    )

    expect(onChange).toHaveBeenCalled()
    expect(currentPredictions[0].probability.equals(75)).toBe(true)
    expect(currentPredictions[0].touched).toBe(true)
  })

  it('updates prediction when text input is changed', () => {
    const onChange = vi.fn()
    const predictions: Prediction[] = [
      { participantId: 'p1', outcomeId: 'o1', probability: new Decimal(0), touched: false },
      { participantId: 'p1', outcomeId: 'o2', probability: new Decimal(0), touched: false },
    ]

    render(
      <PersonNumbers
        participant={participants[0]}
        outcomes={outcomes}
        predictions={predictions}
        onChange={onChange}
      />
    )

    const input = screen.getAllByRole('spinbutton')[0]
    fireEvent.change(input, { target: { value: '33.33' } })

    expect(onChange).toHaveBeenCalled()
    const lastCall = onChange.mock.calls[onChange.mock.calls.length - 1][0]
    expect(lastCall[0].probability.equals(33.33)).toBe(true)
    expect(lastCall[0].touched).toBe(true)
  })

  it('shows warning when probabilities do not sum to 100', () => {
    const predictions: Prediction[] = [
      { participantId: 'p1', outcomeId: 'o1', probability: new Decimal(60), touched: false },
      { participantId: 'p1', outcomeId: 'o2', probability: new Decimal(30), touched: false },
    ]

    render(
      <PersonNumbers
        participant={participants[0]}
        outcomes={outcomes}
        predictions={predictions}
        onChange={vi.fn()}
      />
    )

    expect(screen.getByText(/must sum to 100%/i)).toBeInTheDocument()
  })

  it('does not show warning when probabilities sum to 100', () => {
    const predictions: Prediction[] = [
      { participantId: 'p1', outcomeId: 'o1', probability: new Decimal(60), touched: false },
      { participantId: 'p1', outcomeId: 'o2', probability: new Decimal(40), touched: false },
    ]

    render(
      <PersonNumbers
        participant={participants[0]}
        outcomes={outcomes}
        predictions={predictions}
        onChange={vi.fn()}
      />
    )

    expect(screen.queryByText(/must sum to 100%/i)).not.toBeInTheDocument()
  })

  it('shows normalize button when probabilities do not sum to 100', () => {
    const predictions: Prediction[] = [
      { participantId: 'p1', outcomeId: 'o1', probability: new Decimal(60), touched: false },
      { participantId: 'p1', outcomeId: 'o2', probability: new Decimal(30), touched: false },
    ]

    render(
      <PersonNumbers
        participant={participants[0]}
        outcomes={outcomes}
        predictions={predictions}
        onChange={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: /normalize/i })).toBeInTheDocument()
  })

  it('normalizes probabilities when normalize button is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const predictions: Prediction[] = [
      { participantId: 'p1', outcomeId: 'o1', probability: new Decimal(60), touched: false },
      { participantId: 'p1', outcomeId: 'o2', probability: new Decimal(30), touched: false },
    ]

    render(
      <PersonNumbers
        participant={participants[0]}
        outcomes={outcomes}
        predictions={predictions}
        onChange={onChange}
      />
    )

    const normalizeButton = screen.getByRole('button', { name: /normalize/i })
    await user.click(normalizeButton)

    expect(onChange).toHaveBeenCalled()
    const normalizedPredictions = onChange.mock.calls[0][0]
    const total = normalizedPredictions.reduce(
      (sum: Decimal, p: Prediction) => sum.plus(p.probability),
      new Decimal(0)
    )
    expect(Math.abs(total - 100)).toBeLessThan(0.01) // Allow for floating point errors
  })

  it('auto-distributes remaining probability to untouched predictions after slider interaction', () => {
    const threeOutcomes: Outcome[] = [
      { id: 'o1', label: 'Yes' },
      { id: 'o2', label: 'No' },
      { id: 'o3', label: 'Maybe' },
    ]

    let currentPredictions: Prediction[] = [
      { participantId: 'p1', outcomeId: 'o1', probability: new Decimal(0), touched: false },
      { participantId: 'p1', outcomeId: 'o2', probability: new Decimal(0), touched: false },
      { participantId: 'p1', outcomeId: 'o3', probability: new Decimal(0), touched: false },
    ]

    const onChange = vi.fn(newPredictions => {
      currentPredictions = newPredictions
    })

    const { rerender } = render(
      <PersonNumbers
        participant={participants[0]}
        outcomes={threeOutcomes}
        predictions={currentPredictions}
        onChange={onChange}
      />
    )

    // Get the first slider (for o1)
    const firstSlider = screen.getAllByRole('slider')[0]

    // Change slider to 40% (marks it as touched)
    fireEvent.change(firstSlider, { target: { value: '40' } })

    rerender(
      <PersonNumbers
        participant={participants[0]}
        outcomes={threeOutcomes}
        predictions={currentPredictions}
        onChange={onChange}
      />
    )

    // Trigger auto-distribute by releasing the slider
    fireEvent.mouseUp(firstSlider)

    rerender(
      <PersonNumbers
        participant={participants[0]}
        outcomes={threeOutcomes}
        predictions={currentPredictions}
        onChange={onChange}
      />
    )

    // Should have all 3 predictions
    expect(currentPredictions).toHaveLength(3)

    // First outcome should be touched and at 40%
    const firstPrediction = currentPredictions.find(p => p.outcomeId === 'o1')
    expect(firstPrediction?.probability.equals(40)).toBe(true)
    expect(firstPrediction?.touched).toBe(true)

    // The remaining 60% should be distributed equally to the 2 untouched outcomes (30% each)
    const untouchedPredictions = currentPredictions.filter(p => p.outcomeId !== 'o1')
    expect(untouchedPredictions).toHaveLength(2)
    untouchedPredictions.forEach((p: Prediction) => {
      expect(p.probability.equals(30)).toBe(true)
      expect(p.touched).toBe(false)
    })
  })

  it('calculates correct total after outcome is deleted', () => {
    const threeOutcomes: Outcome[] = [
      { id: 'o1', label: 'Yes' },
      { id: 'o2', label: 'No' },
      { id: 'o3', label: 'Maybe' },
    ]

    // Initial predictions with 3 outcomes (33.33% each)
    const initialPredictions: Prediction[] = [
      { participantId: 'p1', outcomeId: 'o1', probability: new Decimal(33.33), touched: false },
      { participantId: 'p1', outcomeId: 'o2', probability: new Decimal(33.33), touched: false },
      { participantId: 'p1', outcomeId: 'o3', probability: new Decimal(33.34), touched: false },
    ]

    const { rerender } = render(
      <PersonNumbers
        participant={participants[0]}
        outcomes={threeOutcomes}
        predictions={initialPredictions}
        onChange={vi.fn()}
      />
    )

    // Check that total is 100%
    expect(screen.getByText(/Total:/)).toBeInTheDocument()
    expect(screen.getByText('100%')).toBeInTheDocument()

    // Now simulate deleting the third outcome
    // In the real app, predictions would be cleaned up by OutcomesList
    const twoOutcomes: Outcome[] = [
      { id: 'o1', label: 'Yes' },
      { id: 'o2', label: 'No' },
    ]
    const cleanedPredictions = initialPredictions.filter(p => p.outcomeId !== 'o3')

    rerender(
      <PersonNumbers
        participant={participants[0]}
        outcomes={twoOutcomes}
        predictions={cleanedPredictions}
        onChange={vi.fn()}
      />
    )

    // Total should be 66.66% for the remaining predictions
    expect(screen.queryByText('100%')).not.toBeInTheDocument()
    expect(screen.getByText('66.66%')).toBeInTheDocument()
  })

  it('normalizes only existing outcomes after outcome is deleted', async () => {
    const user = userEvent.setup()
    const threeOutcomes: Outcome[] = [
      { id: 'o1', label: 'Yes' },
      { id: 'o2', label: 'No' },
      { id: 'o3', label: 'Maybe' },
    ]

    // Initial predictions with 3 outcomes (33.33% each)
    const initialPredictions: Prediction[] = [
      { participantId: 'p1', outcomeId: 'o1', probability: new Decimal(33.33), touched: false },
      { participantId: 'p1', outcomeId: 'o2', probability: new Decimal(33.33), touched: false },
      { participantId: 'p1', outcomeId: 'o3', probability: new Decimal(33.34), touched: false },
    ]

    let currentPredictions = initialPredictions

    const onChange = vi.fn(newPredictions => {
      currentPredictions = newPredictions
    })

    const { rerender } = render(
      <PersonNumbers
        participant={participants[0]}
        outcomes={threeOutcomes}
        predictions={currentPredictions}
        onChange={onChange}
      />
    )

    // Now simulate deleting the third outcome
    // In the real app, OutcomesList would clean up predictions
    const twoOutcomes: Outcome[] = [
      { id: 'o1', label: 'Yes' },
      { id: 'o2', label: 'No' },
    ]
    currentPredictions = initialPredictions.filter(p => p.outcomeId !== 'o3')

    rerender(
      <PersonNumbers
        participant={participants[0]}
        outcomes={twoOutcomes}
        predictions={currentPredictions}
        onChange={onChange}
      />
    )

    // Total should be 66.66%, showing warning
    expect(screen.getByText('66.66%')).toBeInTheDocument()
    expect(screen.getByText(/must sum to 100%/i)).toBeInTheDocument()

    // Click normalize
    const normalizeButton = screen.getByRole('button', { name: /normalize/i })
    await user.click(normalizeButton)

    // Should have been called
    expect(onChange).toHaveBeenCalled()
    const normalizedPredictions = onChange.mock.calls[onChange.mock.calls.length - 1][0]

    // Calculate total for the existing outcomes (o1 and o2)
    const validPredictions = normalizedPredictions.filter(
      (p: Prediction) => p.outcomeId === 'o1' || p.outcomeId === 'o2'
    )
    const total = validPredictions.reduce(
      (sum: Decimal, p: Prediction) => sum.plus(p.probability),
      new Decimal(0)
    )

    // Total should be exactly 100 for the visible outcomes
    expect(total.toNumber()).toBeCloseTo(100, 2)

    // The deleted outcome's prediction should not exist
    const deletedPrediction = normalizedPredictions.find((p: Prediction) => p.outcomeId === 'o3')
    expect(deletedPrediction).toBeUndefined()
  })

  const both = (yes: number, no: number, touched = true): Prediction[] => [
    { participantId: 'p1', outcomeId: 'o1', probability: new Decimal(yes), touched },
    { participantId: 'p1', outcomeId: 'o2', probability: new Decimal(no), touched },
  ]
  function Stateful({ start }: { start: Prediction[] }) {
    const [predictions, setPredictions] = useState(start)
    return (
      <PersonNumbers
        participant={participants[0]}
        {...{ outcomes, predictions }}
        onChange={setPredictions}
      />
    )
  }

  it('needs one slider for two outcomes, and the other number follows', () => {
    render(<Stateful start={both(60, 40)} />)
    expect(screen.getAllByRole('slider')).toHaveLength(1)
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Alice probability for Yes' }), {
      target: { value: '72.5' },
    })
    expect(screen.getByText('27.5%')).toBeVisible()
  })

  it('has a row for each outcome while the numbers of an old link do not add up', async () => {
    render(<Stateful start={both(60, 60)} />)
    const no = screen.getByRole('spinbutton', { name: 'Alice probability for No' })
    await userEvent.clear(no)
    await userEvent.type(no, '40')
    // It would be bad to lose the field while typing
    expect(no).toHaveFocus()
    expect(no).toHaveValue(40)
    await userEvent.click(document.body)
    expect(screen.getAllByRole('slider')).toHaveLength(1)
  })

  it('says where the numbers came from', () => {
    render(
      <PersonNumbers
        participant={participants[0]}
        outcomes={outcomes}
        predictions={both(55, 45)}
        onChange={vi.fn()}
        provenance="45–62% from elicitation"
      />
    )
    expect(screen.getByText('45–62% from elicitation')).toBeVisible()
  })
})

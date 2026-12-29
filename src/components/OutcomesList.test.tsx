import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Decimal from 'decimal.js'
import OutcomesList from './OutcomesList'
import type { Outcome, Prediction } from '../domain/wager'

const emptyPredictions: Prediction[] = []

describe('OutcomesList', () => {
  it('renders all outcomes with their labels', () => {
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes' },
      { id: '2', label: 'No' },
    ]
    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={vi.fn()} />)

    expect(screen.getByDisplayValue('Yes')).toBeInTheDocument()
    expect(screen.getByDisplayValue('No')).toBeInTheDocument()
  })

  it('calls onChange when outcome label is edited', async () => {
    const user = userEvent.setup()
    let currentOutcomes: Outcome[] = [{ id: '1', label: '' }]
    const onChange = vi.fn(newOutcomes => {
      currentOutcomes = newOutcomes
    })

    const { rerender } = render(
      <OutcomesList outcomes={currentOutcomes} predictions={emptyPredictions} onChange={onChange} />
    )

    const labelInput = screen.getByPlaceholderText('Outcome label')

    for (const char of 'Maybe') {
      await user.type(labelInput, char)
      rerender(
        <OutcomesList
          outcomes={currentOutcomes}
          predictions={emptyPredictions}
          onChange={onChange}
        />
      )
    }

    expect(currentOutcomes[0].label).toBe('Maybe')
  })

  it('shows add outcome button when less than 8 outcomes', () => {
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes' },
      { id: '2', label: 'No' },
    ]
    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: /add outcome/i })).toBeInTheDocument()
  })

  it('lets the keyboard go on in the field that was added', async () => {
    const user = userEvent.setup()
    function Page() {
      const [outcomes, setOutcomes] = useState<Outcome[]>([
        { id: '1', label: 'Yes' },
        { id: '2', label: 'No' },
      ])
      return <OutcomesList outcomes={outcomes} predictions={[]} onChange={setOutcomes} />
    }
    render(<Page />)
    expect(document.body).toHaveFocus()
    for (const name of ['Outcome 3', 'Outcome 4']) {
      screen.getByRole('button', { name: 'Add Outcome' }).focus()
      await user.keyboard('{Enter}')
      expect(screen.getByRole('textbox', { name })).toHaveFocus()
    }
    await user.keyboard('Maybe')
    expect(screen.getByRole('textbox', { name: 'Outcome 4' })).toHaveValue('Maybe')
  })

  it('hides add outcome button when 8 outcomes', () => {
    const outcomes: Outcome[] = Array.from({ length: 8 }, (_, i) => ({
      id: `${i + 1}`,
      label: `Outcome ${i + 1}`,
    }))
    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={vi.fn()} />)

    expect(screen.queryByRole('button', { name: /add outcome/i })).not.toBeInTheDocument()
  })

  it('adds a new outcome when add button is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const outcomes: Outcome[] = [{ id: '1', label: 'Yes' }]

    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: /add outcome/i }))

    expect(onChange).toHaveBeenCalledWith(
      expect.arrayContaining([
        { id: '1', label: 'Yes' },
        expect.objectContaining({ label: 'No', touched: false }),
      ])
    )
  })

  it('shows remove button for each outcome', () => {
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes' },
      { id: '2', label: 'No' },
      { id: '3', label: 'Maybe' },
    ]
    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={vi.fn()} />)

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    expect(removeButtons).toHaveLength(3)
  })

  it('disables remove buttons when exactly 2 outcomes', () => {
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes' },
      { id: '2', label: 'No' },
    ]
    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={vi.fn()} />)

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    expect(removeButtons).toHaveLength(2)
    removeButtons.forEach(button => {
      expect(button).toBeDisabled()
    })
  })

  it('enables remove buttons when more than 2 outcomes', () => {
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes' },
      { id: '2', label: 'No' },
      { id: '3', label: 'Maybe' },
    ]
    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={vi.fn()} />)

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    removeButtons.forEach(button => {
      expect(button).not.toBeDisabled()
    })
  })

  it('removes an outcome when remove button is clicked (untouched)', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes', touched: false },
      { id: '2', label: 'No', touched: false },
      { id: '3', label: 'Maybe', touched: false },
    ]

    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={onChange} />)

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[1]) // Remove "No"

    expect(onChange).toHaveBeenCalledWith([
      { id: '1', label: 'Yes', touched: false },
      { id: '3', label: 'Maybe', touched: false },
    ])
  })

  it('renders default outcomes "Yes" and "No"', () => {
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes' },
      { id: '2', label: 'No' },
    ]
    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={vi.fn()} />)

    expect(screen.getByDisplayValue('Yes')).toBeInTheDocument()
    expect(screen.getByDisplayValue('No')).toBeInTheDocument()
  })

  it('shows confirmation dialog when deleting touched outcome', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes', touched: true },
      { id: '2', label: 'No', touched: false },
      { id: '3', label: 'Maybe', touched: false },
    ]

    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={onChange} />)

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[0]) // Try to remove "Yes"

    expect(screen.getByText('Delete Outcome?')).toBeInTheDocument()
    expect(screen.getByText(/Are you sure you want to delete "Yes"/i)).toBeInTheDocument()
  })

  it('shows confirmation dialog when deleting outcome with touched predictions', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes', touched: false },
      { id: '2', label: 'No', touched: false },
      { id: '3', label: 'Maybe', touched: false },
    ]
    const predictions: Prediction[] = [
      {
        participantId: 'participant1',
        outcomeId: '1',
        probability: new Decimal(50),
        touched: true,
      },
    ]

    render(<OutcomesList outcomes={outcomes} predictions={predictions} onChange={onChange} />)

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[0]) // Try to remove "Yes"

    expect(screen.getByText('Delete Outcome?')).toBeInTheDocument()
  })

  it('deletes outcome without confirmation when untouched', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes', touched: false },
      { id: '2', label: 'No', touched: false },
      { id: '3', label: 'Maybe', touched: false },
    ]
    const predictions: Prediction[] = [
      {
        participantId: 'participant1',
        outcomeId: '1',
        probability: new Decimal(50),
        touched: false,
      },
    ]

    render(<OutcomesList outcomes={outcomes} predictions={predictions} onChange={onChange} />)

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[1]) // Remove "No"

    expect(onChange).toHaveBeenCalledWith([
      { id: '1', label: 'Yes', touched: false },
      { id: '3', label: 'Maybe', touched: false },
    ])
    expect(screen.queryByText('Delete Outcome?')).not.toBeInTheDocument()
  })

  it('deletes outcome after confirmation', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes', touched: true },
      { id: '2', label: 'No', touched: false },
      { id: '3', label: 'Maybe', touched: false },
    ]

    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={onChange} />)

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[0]) // Try to remove "Yes"

    // Confirm deletion
    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onChange).toHaveBeenCalledWith([
      { id: '2', label: 'No', touched: false },
      { id: '3', label: 'Maybe', touched: false },
    ])
  })

  it('cancels outcome deletion when cancel is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes', touched: true },
      { id: '2', label: 'No', touched: false },
      { id: '3', label: 'Maybe', touched: false },
    ]

    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={onChange} />)

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[0]) // Try to remove "Yes"

    // Cancel deletion
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onChange).not.toHaveBeenCalled()
    expect(screen.queryByText('Delete Outcome?')).not.toBeInTheDocument()
  })

  it('adds third outcome with default label "Sunny"', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes' },
      { id: '2', label: 'No' },
    ]

    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: /add outcome/i }))

    expect(onChange).toHaveBeenCalledWith(
      expect.arrayContaining([
        { id: '1', label: 'Yes' },
        { id: '2', label: 'No' },
        expect.objectContaining({ label: 'Sunny', touched: false }),
      ])
    )
  })

  it('adds outcomes with weather-themed default labels in order', async () => {
    const user = userEvent.setup()
    let currentOutcomes: Outcome[] = [
      { id: '1', label: 'Yes' },
      { id: '2', label: 'No' },
    ]
    const onChange = vi.fn(newOutcomes => {
      currentOutcomes = newOutcomes
    })

    const { rerender } = render(
      <OutcomesList outcomes={currentOutcomes} predictions={emptyPredictions} onChange={onChange} />
    )

    // Add third outcome - should be Sunny
    await user.click(screen.getByRole('button', { name: /add outcome/i }))
    rerender(
      <OutcomesList outcomes={currentOutcomes} predictions={emptyPredictions} onChange={onChange} />
    )
    expect(currentOutcomes[2].label).toBe('Sunny')

    // Add fourth outcome - should be Rainy
    await user.click(screen.getByRole('button', { name: /add outcome/i }))
    rerender(
      <OutcomesList outcomes={currentOutcomes} predictions={emptyPredictions} onChange={onChange} />
    )
    expect(currentOutcomes[3].label).toBe('Rainy')

    // Add fifth outcome - should be Cloudy
    await user.click(screen.getByRole('button', { name: /add outcome/i }))
    rerender(
      <OutcomesList outcomes={currentOutcomes} predictions={emptyPredictions} onChange={onChange} />
    )
    expect(currentOutcomes[4].label).toBe('Cloudy')
  })

  it('new outcomes with default labels should be clearable on first input', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const outcomes: Outcome[] = [
      { id: '1', label: 'Yes' },
      { id: '2', label: 'No' },
      { id: '3', label: 'Sunny', touched: false },
    ]

    render(<OutcomesList outcomes={outcomes} predictions={emptyPredictions} onChange={onChange} />)

    const sunnyInput = screen.getByDisplayValue('Sunny')
    await user.click(sunnyInput)
    await user.type(sunnyInput, 'X')

    expect(onChange).toHaveBeenLastCalledWith([
      { id: '1', label: 'Yes' },
      { id: '2', label: 'No' },
      { id: '3', label: 'X', touched: true },
    ])
  })

  describe('ranges', () => {
    const open = async (outcomes: Outcome[], onChange = vi.fn(), onPredictionsChange = vi.fn()) => {
      render(
        // As in the form for a prediction
        <form onSubmit={outer}>
          <OutcomesList
            outcomes={outcomes}
            predictions={emptyPredictions}
            onChange={onChange}
            onPredictionsChange={onPredictionsChange}
          />
        </form>
      )
      await userEvent.click(screen.getByRole('button', { name: 'Make ranges…' }))
    }
    const outer = vi.fn()
    const YES_NO: Outcome[] = [
      { id: '1', label: 'Yes' },
      { id: '2', label: 'No' },
    ]

    it('writes the labels, and shows them before', async () => {
      const onChange = vi.fn()
      const onPredictionsChange = vi.fn()
      await open(YES_NO, onChange, onPredictionsChange)
      await userEvent.click(screen.getByRole('button', { name: 'Use these outcomes' }))
      expect(screen.getByRole('alert')).toHaveTextContent('Enter at least one boundary.')
      await userEvent.type(screen.getByRole('textbox', { name: /^Unit/ }), '°C')
      await userEvent.type(screen.getByRole('textbox', { name: 'Boundaries' }), '0 5')
      const labels = ['below 0 °C', '0 to below 5 °C', '5 °C or more']
      expect(screen.getAllByRole('listitem').map(item => item.textContent)).toEqual(labels)
      expect(screen.queryByText(/This replaces/)).toBeNull()
      await userEvent.type(screen.getByRole('textbox', { name: 'Boundaries' }), '{Enter}')
      expect(onChange).toHaveBeenCalledWith(
        labels.map(label => ({ id: expect.any(String), label, touched: true }))
      )
      expect(onPredictionsChange).toHaveBeenCalledWith([])
      expect(outer).not.toHaveBeenCalled()
      expect(screen.queryByRole('dialog')).toBeNull()
    })

    it('has “never” for years, and warns if something is lost', async () => {
      await open([{ id: '1', label: 'Soon', touched: true }, YES_NO[1]])
      expect(screen.getByText(/This replaces/)).toBeVisible()
      await userEvent.click(screen.getByRole('button', { name: 'Years' }))
      await userEvent.type(screen.getByRole('textbox', { name: 'Boundaries' }), '2027 2028')
      const last = () => screen.getAllByRole('listitem').slice(-1)[0]
      expect(last()).toHaveTextContent('never')
      await userEvent.click(screen.getByRole('checkbox', { name: 'Perhaps it never happens' }))
      expect(last()).toHaveTextContent('2028 or later')
    })

    it('says at once why there are no outcomes any more', async () => {
      await open(YES_NO)
      const boundaries = screen.getByRole('textbox', { name: 'Boundaries' })
      await userEvent.type(boundaries, '1 2 3 4 5 6 7 -')
      expect(screen.queryByRole('alert')).toBeNull()
      await userEvent.type(boundaries, '{Backspace}8')
      expect(screen.getByRole('alert')).toHaveTextContent(/These are 9 outcomes.*at most 8/)
      await userEvent.type(boundaries, '{Backspace}')
      expect(screen.queryByRole('alert')).toBeNull()
      expect(screen.getAllByRole('listitem')).toHaveLength(8)
    })

    it('takes months', async () => {
      await open(YES_NO)
      await userEvent.click(screen.getByRole('button', { name: 'Months' }))
      await userEvent.type(screen.getByRole('textbox', { name: 'Boundaries' }), '3/2027 6/2027')
      expect(screen.getAllByRole('listitem')[1]).toHaveTextContent(/^Mar\w* 2027 to May 2027$/)
    })

    it('offers one more day after each one', async () => {
      await open(YES_NO)
      await userEvent.click(screen.getByRole('button', { name: 'Days' }))
      await userEvent.type(screen.getByLabelText('Boundary 1'), '2027-03-01')
      expect(screen.getByLabelText('Boundary 2')).toHaveValue('')
      expect(screen.getAllByRole('listitem')).toHaveLength(3)
    })
  })
})

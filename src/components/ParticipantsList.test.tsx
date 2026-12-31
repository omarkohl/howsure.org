import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Decimal from 'decimal.js'
import ParticipantsList from './ParticipantsList'
import type { Participant, Prediction } from '../domain/wager'

const emptyPredictions: Prediction[] = []

describe('ParticipantsList', () => {
  it('renders all participants with their names', () => {
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100) },
      { id: '2', name: 'Bob', maxBet: new Decimal(50) },
    ]
    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={vi.fn()}
        stakes="usd"
      />
    )

    expect(screen.getByDisplayValue('Alice')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Bob')).toBeInTheDocument()
  })

  describe('max bet hint', () => {
    it('explains how max bets work while any participant still has 0', () => {
      const participants: Participant[] = [
        { id: '1', name: 'Alice', maxBet: new Decimal(100) },
        { id: '2', name: 'Bob', maxBet: new Decimal(0) },
      ]
      render(
        <ParticipantsList
          participants={participants}
          predictions={emptyPredictions}
          onChange={vi.fn()}
          stakes="usd"
        />
      )

      expect(screen.getByText(/lowest max bet/i)).toBeInTheDocument()
    })

    it('hides the hint once everyone has a max bet', () => {
      const participants: Participant[] = [
        { id: '1', name: 'Alice', maxBet: new Decimal(100) },
        { id: '2', name: 'Bob', maxBet: new Decimal(50) },
      ]
      render(
        <ParticipantsList
          participants={participants}
          predictions={emptyPredictions}
          onChange={vi.fn()}
          stakes="usd"
        />
      )

      expect(screen.queryByText(/lowest max bet/i)).not.toBeInTheDocument()
    })
  })

  describe('use max bet for everyone', () => {
    it('offers the action only for a non-zero max bet that others do not share', () => {
      const participants: Participant[] = [
        { id: '1', name: 'Alice', maxBet: new Decimal(100) },
        { id: '2', name: 'Bob', maxBet: new Decimal(0) },
        { id: '3', name: 'Carol', maxBet: new Decimal(100) },
      ]
      render(
        <ParticipantsList
          participants={participants}
          predictions={emptyPredictions}
          onChange={vi.fn()}
          stakes="usd"
        />
      )

      expect(
        screen.getByRole('button', { name: "Use Alice's max bet for everyone" })
      ).toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: "Use Carol's max bet for everyone" })
      ).toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: "Use Bob's max bet for everyone" })
      ).not.toBeInTheDocument()
    })

    it('does not offer the action when all max bets are already equal', () => {
      const participants: Participant[] = [
        { id: '1', name: 'Alice', maxBet: new Decimal(100) },
        { id: '2', name: 'Bob', maxBet: new Decimal(100) },
      ]
      render(
        <ParticipantsList
          participants={participants}
          predictions={emptyPredictions}
          onChange={vi.fn()}
          stakes="usd"
        />
      )

      expect(screen.queryByRole('button', { name: /max bet for everyone/ })).not.toBeInTheDocument()
    })

    it('copies the max bet to every participant', async () => {
      const user = userEvent.setup()
      const onChange = vi.fn()
      const participants: Participant[] = [
        { id: '1', name: 'Alice', maxBet: new Decimal(100), touched: true },
        { id: '2', name: 'Bob', maxBet: new Decimal(0) },
        { id: '3', name: 'Carol', maxBet: new Decimal(25), touched: true },
      ]
      render(
        <ParticipantsList
          participants={participants}
          predictions={emptyPredictions}
          onChange={onChange}
          stakes="usd"
        />
      )

      await user.click(screen.getByRole('button', { name: "Use Alice's max bet for everyone" }))

      expect(onChange).toHaveBeenCalledTimes(1)
      const updated = onChange.mock.calls[0][0] as Participant[]
      expect(updated.map(p => p.maxBet.toString())).toEqual(['100', '100', '100'])
      expect(updated.every(p => p.touched)).toBe(true)
    })
  })

  it('renders max bet inputs with values', () => {
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100) },
      { id: '2', name: 'Bob', maxBet: new Decimal(50) },
    ]
    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={vi.fn()}
        stakes="usd"
      />
    )

    expect(screen.getByDisplayValue('100')).toBeInTheDocument()
    expect(screen.getByDisplayValue('50')).toBeInTheDocument()
  })

  it('calls onChange when participant name is edited', async () => {
    const user = userEvent.setup()
    let currentParticipants: Participant[] = [{ id: '1', name: '', maxBet: new Decimal(100) }]
    const onChange = vi.fn(newParticipants => {
      currentParticipants = newParticipants
    })

    const { rerender } = render(
      <ParticipantsList
        participants={currentParticipants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    const nameInput = screen.getByPlaceholderText('Participant name')

    for (const char of 'Charlie') {
      await user.type(nameInput, char)
      rerender(
        <ParticipantsList
          participants={currentParticipants}
          predictions={emptyPredictions}
          onChange={onChange}
          stakes="usd"
        />
      )
    }

    expect(currentParticipants[0].name).toBe('Charlie')
  })

  it('calls onChange when max bet is edited', async () => {
    const user = userEvent.setup()
    let currentParticipants: Participant[] = [{ id: '1', name: 'Alice', maxBet: new Decimal(0) }]
    const onChange = vi.fn(newParticipants => {
      currentParticipants = newParticipants
    })

    const { rerender } = render(
      <ParticipantsList
        participants={currentParticipants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    const maxBetInputs = screen.getAllByRole('spinbutton', { name: 'Max bet for Alice' })

    // Type value and blur to trigger onChange
    await user.clear(maxBetInputs[0])
    await user.type(maxBetInputs[0], '200')
    await user.tab()
    rerender(
      <ParticipantsList
        participants={currentParticipants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    expect(currentParticipants[0].maxBet.toNumber()).toBe(200)
  })

  it('changes the max bet with buttons', async () => {
    const onChange = vi.fn()
    render(
      <ParticipantsList
        participants={[{ id: '1', name: 'Alice', maxBet: new Decimal(7) }]}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )
    await userEvent.click(screen.getByRole('button', { name: '1 more' }))
    expect(onChange.mock.lastCall![0][0]).toMatchObject({ maxBet: new Decimal(8), touched: true })
    await userEvent.click(screen.getByRole('button', { name: '20' }))
    expect(onChange.mock.lastCall![0][0].maxBet.toNumber()).toBe(20)
  })

  it('shows add participant button when less than 8 participants', () => {
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100) },
      { id: '2', name: 'Bob', maxBet: new Decimal(50) },
    ]
    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={vi.fn()}
        stakes="usd"
      />
    )

    expect(screen.getByRole('button', { name: /add participant/i })).toBeInTheDocument()
  })

  it('hides add participant button when 8 participants', () => {
    const participants: Participant[] = Array.from({ length: 8 }, (_, i) => ({
      id: `${i + 1}`,
      name: `Person ${i + 1}`,
      maxBet: new Decimal(100),
    }))
    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={vi.fn()}
        stakes="usd"
      />
    )

    expect(screen.queryByRole('button', { name: /add participant/i })).not.toBeInTheDocument()
  })

  it('adds a new participant when add button is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const participants: Participant[] = [{ id: '1', name: 'Alice', maxBet: new Decimal(100) }]

    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    await user.click(screen.getByRole('button', { name: /add participant/i }))

    expect(onChange).toHaveBeenCalledWith(
      expect.arrayContaining([
        { id: '1', name: 'Alice', maxBet: new Decimal(100) },
        expect.objectContaining({ name: 'Baani', maxBet: new Decimal(0), touched: false }),
      ])
    )
  })

  it('shows remove button for each participant', () => {
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100) },
      { id: '2', name: 'Bob', maxBet: new Decimal(50) },
      { id: '3', name: 'Charlie', maxBet: new Decimal(75) },
    ]
    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={vi.fn()}
        stakes="usd"
      />
    )

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    expect(removeButtons).toHaveLength(3)
  })

  it('disables remove buttons when exactly 2 participants', () => {
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100) },
      { id: '2', name: 'Bob', maxBet: new Decimal(50) },
    ]
    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={vi.fn()}
        stakes="usd"
      />
    )

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    expect(removeButtons).toHaveLength(2)
    removeButtons.forEach(button => {
      expect(button).toBeDisabled()
    })
  })

  it('enables remove buttons when more than 2 participants', () => {
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100) },
      { id: '2', name: 'Bob', maxBet: new Decimal(50) },
      { id: '3', name: 'Charlie', maxBet: new Decimal(75) },
    ]
    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={vi.fn()}
        stakes="usd"
      />
    )

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    removeButtons.forEach(button => {
      expect(button).not.toBeDisabled()
    })
  })

  it('removes a participant when remove button is clicked (untouched)', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100), touched: false },
      { id: '2', name: 'Bob', maxBet: new Decimal(50), touched: false },
      { id: '3', name: 'Charlie', maxBet: new Decimal(75), touched: false },
    ]

    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[1]) // Remove Bob

    expect(onChange).toHaveBeenCalledWith([
      { id: '1', name: 'Alice', maxBet: new Decimal(100), touched: false },
      { id: '3', name: 'Charlie', maxBet: new Decimal(75), touched: false },
    ])
  })

  it('renders default placeholder names "Artem" and "Baani"', () => {
    const participants: Participant[] = [
      { id: '1', name: 'Artem', maxBet: new Decimal(0) },
      { id: '2', name: 'Baani', maxBet: new Decimal(0) },
    ]
    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={vi.fn()}
        stakes="usd"
      />
    )

    expect(screen.getByDisplayValue('Artem')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Baani')).toBeInTheDocument()
  })

  it('clears placeholder name on first input', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const participants: Participant[] = [{ id: '1', name: 'Artem', maxBet: new Decimal(0) }]

    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    const nameInput = screen.getByDisplayValue('Artem')
    await user.click(nameInput)
    await user.type(nameInput, 'A')

    expect(onChange).toHaveBeenLastCalledWith([
      { id: '1', name: 'A', maxBet: new Decimal(0), touched: true },
    ])
  })

  it('names the currency beside the amount', () => {
    const participants: Participant[] = [{ id: '1', name: 'Alice', maxBet: new Decimal(100) }]
    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={vi.fn()}
        stakes="usd"
      />
    )

    expect(screen.getByText('US Dollar')).toBeInTheDocument()
  })

  it('names what else is at stake beside the amount', () => {
    const participants: Participant[] = [{ id: '1', name: 'Alice', maxBet: new Decimal(10) }]
    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={vi.fn()}
        stakes="cookies"
      />
    )

    expect(screen.getByText(/cookies/i)).toBeInTheDocument()
  })

  it('shows confirmation dialog when deleting touched participant', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100), touched: true },
      { id: '2', name: 'Bob', maxBet: new Decimal(50), touched: false },
      { id: '3', name: 'Charlie', maxBet: new Decimal(75), touched: false },
    ]

    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[0]) // Try to remove Alice

    expect(screen.getByText('Delete Participant?')).toBeInTheDocument()
    expect(screen.getByText(/Are you sure you want to delete Alice/i)).toBeInTheDocument()
  })

  it('shows confirmation dialog when deleting participant with touched predictions', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100), touched: false },
      { id: '2', name: 'Bob', maxBet: new Decimal(50), touched: false },
      { id: '3', name: 'Charlie', maxBet: new Decimal(75), touched: false },
    ]
    const predictions: Prediction[] = [
      {
        participantId: '1',
        outcomeId: 'outcome1',
        probability: new Decimal(50),
        touched: true,
      },
    ]

    render(
      <ParticipantsList
        participants={participants}
        predictions={predictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[0]) // Try to remove Alice

    expect(screen.getByText('Delete Participant?')).toBeInTheDocument()
  })

  it('deletes participant without confirmation when untouched', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100), touched: false },
      { id: '2', name: 'Bob', maxBet: new Decimal(50), touched: false },
      { id: '3', name: 'Charlie', maxBet: new Decimal(75), touched: false },
    ]
    const predictions: Prediction[] = [
      {
        participantId: '1',
        outcomeId: 'outcome1',
        probability: new Decimal(50),
        touched: false,
      },
    ]

    render(
      <ParticipantsList
        participants={participants}
        predictions={predictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[1]) // Remove Bob

    expect(onChange).toHaveBeenCalledWith([
      { id: '1', name: 'Alice', maxBet: new Decimal(100), touched: false },
      { id: '3', name: 'Charlie', maxBet: new Decimal(75), touched: false },
    ])
    expect(screen.queryByText('Delete Participant?')).not.toBeInTheDocument()
  })

  it('deletes participant after confirmation', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100), touched: true },
      { id: '2', name: 'Bob', maxBet: new Decimal(50), touched: false },
      { id: '3', name: 'Charlie', maxBet: new Decimal(75), touched: false },
    ]

    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[0]) // Try to remove Alice

    // Confirm deletion
    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onChange).toHaveBeenCalledWith([
      { id: '2', name: 'Bob', maxBet: new Decimal(50), touched: false },
      { id: '3', name: 'Charlie', maxBet: new Decimal(75), touched: false },
    ])
  })

  it('cancels participant deletion when cancel is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const participants: Participant[] = [
      { id: '1', name: 'Alice', maxBet: new Decimal(100), touched: true },
      { id: '2', name: 'Bob', maxBet: new Decimal(50), touched: false },
      { id: '3', name: 'Charlie', maxBet: new Decimal(75), touched: false },
    ]

    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    const removeButtons = screen.getAllByRole('button', { name: /remove/i })
    await user.click(removeButtons[0]) // Try to remove Alice

    // Cancel deletion
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onChange).not.toHaveBeenCalled()
    expect(screen.queryByText('Delete Participant?')).not.toBeInTheDocument()
  })

  it('allows clearing max bet field and defaults to 0 on blur', async () => {
    const user = userEvent.setup()
    let currentParticipants: Participant[] = [{ id: '1', name: 'Alice', maxBet: new Decimal(100) }]
    const onChange = vi.fn(newParticipants => {
      currentParticipants = newParticipants
    })

    const { rerender } = render(
      <ParticipantsList
        participants={currentParticipants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    const maxBetInput = screen.getByDisplayValue('100')
    await user.clear(maxBetInput)

    // Field should be clearable (empty)
    expect(maxBetInput).toHaveValue(null)

    // After blur, value should default to 0
    await user.tab()
    rerender(
      <ParticipantsList
        participants={currentParticipants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    expect(currentParticipants[0].maxBet.toNumber()).toBe(0)
  })

  it('adds third participant with default name "Chau"', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const participants: Participant[] = [
      { id: '1', name: 'Artem', maxBet: new Decimal(0) },
      { id: '2', name: 'Baani', maxBet: new Decimal(0) },
    ]

    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    await user.click(screen.getByRole('button', { name: /add participant/i }))

    expect(onChange).toHaveBeenCalledWith(
      expect.arrayContaining([
        { id: '1', name: 'Artem', maxBet: new Decimal(0) },
        { id: '2', name: 'Baani', maxBet: new Decimal(0) },
        expect.objectContaining({ name: 'Chau', maxBet: new Decimal(0), touched: false }),
      ])
    )
  })

  it('adds participants with diverse international default names in order', async () => {
    const user = userEvent.setup()
    let currentParticipants: Participant[] = [
      { id: '1', name: 'Artem', maxBet: new Decimal(0) },
      { id: '2', name: 'Baani', maxBet: new Decimal(0) },
    ]
    const onChange = vi.fn(newParticipants => {
      currentParticipants = newParticipants
    })

    const { rerender } = render(
      <ParticipantsList
        participants={currentParticipants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    // Add third participant - should be Chau
    await user.click(screen.getByRole('button', { name: /add participant/i }))
    rerender(
      <ParticipantsList
        participants={currentParticipants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )
    expect(currentParticipants[2].name).toBe('Chau')

    // Add fourth participant - should be Devi
    await user.click(screen.getByRole('button', { name: /add participant/i }))
    rerender(
      <ParticipantsList
        participants={currentParticipants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )
    expect(currentParticipants[3].name).toBe('Devi')

    // Add fifth participant - should be Elena
    await user.click(screen.getByRole('button', { name: /add participant/i }))
    rerender(
      <ParticipantsList
        participants={currentParticipants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )
    expect(currentParticipants[4].name).toBe('Elena')
  })

  it('new participants with default names should be clearable on first input', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const participants: Participant[] = [
      { id: '1', name: 'Artem', maxBet: new Decimal(0) },
      { id: '2', name: 'Baani', maxBet: new Decimal(0) },
      { id: '3', name: 'Chau', maxBet: new Decimal(0), touched: false },
    ]

    render(
      <ParticipantsList
        participants={participants}
        predictions={emptyPredictions}
        onChange={onChange}
        stakes="usd"
      />
    )

    const carlosInput = screen.getByDisplayValue('Chau')
    await user.click(carlosInput)
    await user.type(carlosInput, 'X')

    expect(onChange).toHaveBeenLastCalledWith([
      { id: '1', name: 'Artem', maxBet: new Decimal(0) },
      { id: '2', name: 'Baani', maxBet: new Decimal(0) },
      { id: '3', name: 'X', maxBet: new Decimal(0), touched: true },
    ])
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Decimal from 'decimal.js'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { AmountPicker } from '../../components/AmountField'

function Picker() {
  const [maxBet, setMaxBet] = useState(new Decimal(3))
  return (
    <AmountPicker
      maxBet={maxBet}
      stakes="eur"
      onChange={change => change.maxBet && setMaxBet(change.maxBet)}
    />
  )
}

it('fills in the amount with buttons, of which none looks chosen', async () => {
  render(<Picker />)
  const field = screen.getByRole('spinbutton', { name: 'You bet at most' })
  const click = (name: string) => userEvent.click(screen.getByRole('button', { name }))
  await click('10')
  expect(field).toHaveValue(10)
  const usual = screen.getByRole('button', { name: '10' })
  expect(usual).not.toHaveAttribute('aria-pressed')
  expect(field.compareDocumentPosition(usual)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  await click('1 more')
  await click('5 less')
  expect(field).toHaveValue(6)
  await click('5 less')
  await click('5 less')
  expect(field).toHaveValue(0) // never less
  expect(screen.getByRole('button', { name: '1 less' })).toHaveAttribute('aria-disabled', 'true')
})

import { expect, it } from 'vitest'
import { DATE_FORMATS, readDay, writeDay } from './dateFormat'

it.each(DATE_FORMATS)('reads what it writes, and also YYYY-MM-DD: %s', format => {
  expect(readDay(writeDay('2026-02-03', format), format)).toBe('2026-02-03')
  expect(readDay('2026-02-03', format)).toBe('2026-02-03')
})

it('takes short forms and other signs between the numbers', () => {
  expect(readDay('3.2.26', 'DD.MM.YYYY')).toBe('2026-02-03')
  expect(readDay(' 2/3/2026 ', 'MM/DD/YYYY')).toBe('2026-02-03')
  expect(readDay('3-2-2026', 'DD/MM/YYYY')).toBe('2026-02-03')
})

it.each([
  '',
  '3',
  '3.2.',
  '3.2.202',
  '31.2.2026',
  '1.13.2026',
  '0.1.2026',
  '3.2.20261',
  'x.2.2026',
])('does not take “%s” for a day', text => expect(readDay(text, 'DD.MM.YYYY')).toBeUndefined())

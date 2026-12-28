import { describe, expect, it } from 'vitest'
import { wordDiff } from './wordDiff'

const marked = (before: string, after: string) =>
  wordDiff(before, after).map(parts => parts.map(p => (p.isNew ? `[${p.text}]` : p.text)).join(''))

describe('wordDiff', () => {
  it('marks the words that differ', () => {
    expect(marked('It rains on Monday', 'It rains on Tuesday')).toEqual([
      'It rains on [Monday]',
      'It rains on [Tuesday]',
    ])
  })

  it('marks what is only in one of them', () => {
    expect(marked('It rains', 'It rains in Berlin')).toEqual(['It rains', 'It rains[ in Berlin]'])
    expect(marked('It really rains', 'It rains')).toEqual(['It [really ]rains', 'It rains'])
  })

  it('marks nothing in equal texts, and all of a new one', () => {
    expect(marked('Same', 'Same')).toEqual(['Same', 'Same'])
    expect(marked('', 'New')).toEqual(['', '[New]'])
  })

  it('leaves very long texts unmarked', () => {
    const long = 'word '.repeat(2000)
    expect(marked(long, `${long}end`)).toEqual([long, `${long}end`])
  })
})

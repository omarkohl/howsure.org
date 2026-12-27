import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { chooseLanguage, listOf, plural, preferredLanguage, setLanguage, t } from '.'
import Trans from './Trans'
import de from './de'

afterEach(async () => {
  localStorage.clear()
  vi.restoreAllMocks()
  await setLanguage('en')
})

const speaks = (...tags: string[]) => vi.spyOn(navigator, 'languages', 'get').mockReturnValue(tags)

describe('the language', () => {
  it('is the first one of the browser that the site speaks', () => {
    speaks('fr-CH', 'de-CH', 'en')
    expect(preferredLanguage()).toBe('de')
  })

  it('is English for everybody else', () => {
    speaks('fr')
    expect(preferredLanguage()).toBe('en')
  })

  it('is what the user has chosen, also after a reload', async () => {
    speaks('en')
    await chooseLanguage('de')
    expect(preferredLanguage()).toBe('de')
    expect(document.documentElement.lang).toBe('de')
    expect(t('Language')).toBe('Sprache')
  })
})

describe('the texts', () => {
  it('put values where the translation wants them', async () => {
    const text = 'Bet with {names}'
    expect(t(text, { names: 'Bob' })).toBe('Bet with Bob')
    await setLanguage('de')
    expect(t(text, { names: 'Bob' })).toBe('Mit Bob wetten')
  })

  it('have a form for one and for several', async () => {
    const people = (n: number) => plural(n, '{n} member', '{n} members')
    expect([people(1), people(2)]).toEqual(['1 member', '2 members'])
    await setLanguage('de')
    expect([people(1), people(2)]).toEqual(['1 Mitglied', '2 Mitglieder'])
  })

  it('take elements', () => {
    const { container } = render(<Trans text="Bet with {names}" names={<b>Bob</b>} />)
    expect(container.innerHTML).toBe('Bet with <b>Bob</b>')
  })

  it('list names as the language does', async () => {
    await setLanguage('de')
    expect(listOf(['Bob', 'Lea', 'Tom'])).toBe('Bob, Lea und Tom')
  })

  it('keep all values in every translation', () => {
    const valuesIn = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(String).sort()
    for (const [english, german] of Object.entries(de)) {
      const forms = typeof german === 'string' ? [german] : [(german as { other: string }).other]
      for (const form of forms) expect(valuesIn(form), english).toEqual(valuesIn(english))
    }
  })
})

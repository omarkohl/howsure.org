import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { chooseLanguage, listOf, plural, preferredLanguage, setLanguage, t, translated } from '.'
import Trans from './Trans'
import de from './de'
import es from './es'
import fr from './fr'
import pt from './pt'

afterEach(async () => {
  localStorage.clear()
  vi.restoreAllMocks()
  await setLanguage('en')
})

const speaks = (...tags: string[]) => vi.spyOn(navigator, 'languages', 'get').mockReturnValue(tags)

describe('the language', () => {
  it('is the first one of the browser that the site has', () => {
    speaks('it-CH', 'de-CH', 'en')
    expect(preferredLanguage()).toBe('de')
    speaks('fr-CA', 'en')
    expect(preferredLanguage()).toBe('fr')
    speaks('pt-BR')
    expect(preferredLanguage()).toBe('pt')
    speaks('it')
    expect(preferredLanguage()).toBe('en')
  })

  it('is what the user has chosen, also after a reload', async () => {
    await chooseLanguage('de')
    expect(preferredLanguage()).toBe('de')
    expect(document.documentElement.lang).toBe('de')
    expect(t('Language')).toBe('Sprache')
  })
})

describe('what the server says', () => {
  it('has a translation, also with values in it', async () => {
    await setLanguage('de')
    expect(translated('This name is taken.')).toBe('Dieser Name ist vergeben.')
    expect(translated('A claim has 2 to 20 outcomes.')).toBe('Eine Aussage hat 2 bis 20 Antworten.')
    expect(translated('Something new.')).toBe('Something new.')
  })

  it.each(['de', 'es', 'fr', 'pt'] as const)('is all translated: %s', async language => {
    await setLanguage(language)
    const files = import.meta.glob<string>(
      [
        '../../server/internal/{api,claims,groups,auth}/*.go',
        '!../../server/internal/**/*_test.go',
        '!../../server/internal/auth/a*.go', // mails
      ],
      { query: '?raw', import: 'default', eager: true }
    )
    const texts = Object.values(files).flatMap(code =>
      [...code.matchAll(/"([A-Z][^"\n]{10,}[.?])"/g)].map(([, text]) =>
        text.replace(/%[ds]/g, '7').replace(/%%/g, '%')
      )
    )
    expect(texts.length).toBeGreaterThan(50)
    expect(texts.filter(text => translated(text) === text)).toEqual([])
  })
})

describe('the texts', () => {
  it('put values where the translation wants them', async () => {
    const text = 'Wager with {names}'
    expect(t(text, { names: 'Bob' })).toBe('Wager with Bob')
    await setLanguage('de')
    expect(t(text, { names: 'Bob' })).toBe('Mit Bob wetten')
  })

  it('have a form for one and for several', async () => {
    const people = (n: number) => plural(n, '{n} member', '{n} members')
    expect([people(1), people(2)]).toEqual(['1 member', '2 members'])
    await setLanguage('de')
    expect([people(1), people(2)]).toEqual(['1 Mitglied', '2 Mitglieder'])
  })

  it.each(Object.entries({ es, fr, pt }))('are the same ones in every language: %s', (_, texts) => {
    expect(Object.keys(texts).sort()).toEqual(Object.keys(de).sort())
  })

  it('take elements', () => {
    const { container } = render(<Trans text="Wager with {names}" names={<b>Bob</b>} />)
    expect(container.innerHTML).toBe('Wager with <b>Bob</b>')
  })

  it('list names as the language does', async () => {
    await setLanguage('de')
    expect(listOf(['Bob', 'Lea', 'Tom'])).toBe('Bob, Lea und Tom')
  })

  it.each(Object.entries({ de, es, fr, pt }))(
    'keep all values in every translation: %s',
    (_, texts) => {
      const valuesIn = (text: string) => [...text.matchAll(/\{\w+\}/g)].map(String).sort()
      for (const [english, translation] of Object.entries(texts)) {
        const forms = typeof translation === 'string' ? [translation] : [translation.other]
        for (const form of forms) expect(valuesIn(form), english).toEqual(valuesIn(english))
      }
    }
  )
})

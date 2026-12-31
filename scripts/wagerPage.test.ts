import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'
import { wagerPage } from './wagerPage'

const index = readFileSync('index.html', 'utf8')
const contents = (html: string, name: string) => {
  const page = new DOMParser().parseFromString(html, 'text/html')
  return [...page.querySelectorAll(`meta[property$="${name}"], meta[name="${name}"]`)].map(meta =>
    meta.getAttribute('content')
  )
}

describe('the page of the calculator', () => {
  const page = wagerPage(index)

  it('says in a preview what it is', () => {
    expect(contents(page, ':title')).toEqual(['Wager Calculator', 'Wager Calculator'])
    expect(contents(page, ':alt')).toEqual(['Wager Calculator'])
    expect(contents(page, 'description')).toEqual(Array(3).fill(expect.stringMatching(/fair bet/)))
    expect(contents(page, ':url')).toEqual([
      '{{SITE_URL}}/wager',
      '{{SITE_URL}}/og-wager.png',
      '{{SITE_URL}}/wager',
    ])
    expect(contents(page, ':image')).toEqual(Array(2).fill('{{SITE_URL}}/og-wager.png'))
  })

  it('is the same app', () => {
    const bodyOf = (html: string) => html.slice(html.indexOf('<body>'))
    expect(bodyOf(page)).toBe(bodyOf(index))
    expect(page).toContain('content="HowSure Tools"') // the name of the site
  })

  it('does not go unnoticed if index.html changes', () => {
    expect(() => wagerPage('<title>x</title>')).toThrow('index.html has no')
  })
})

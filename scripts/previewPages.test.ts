import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'
import { previewPage } from './previewPages'

const index = readFileSync('index.html', 'utf8')
const contents = (html: string, name: string) => {
  const page = new DOMParser().parseFromString(html, 'text/html')
  return [...page.querySelectorAll(`meta[property$="${name}"], meta[name="${name}"]`)].map(meta =>
    meta.getAttribute('content')
  )
}

describe.each([
  ['wager', 'wager', 'Wager Calculator', /fair bet/],
  ['public', 'public{{TOKEN}}', '{{TITLE}}', /^{{TEXT}}$/],
] as const)('the page /%s', (route, path, title, description) => {
  const page = previewPage(index, route)

  it('says in a preview what it is', () => {
    expect(contents(page, ':title')).toEqual([title, title])
    expect(contents(page, ':alt')).toEqual([title])
    expect(contents(page, 'description')).toEqual(Array(3).fill(expect.stringMatching(description)))
    expect(contents(page, ':url')).toEqual([
      `{{SITE_URL}}/${path}`,
      `{{SITE_URL}}/og-${route}.png`,
      `{{SITE_URL}}/${path}`,
    ])
    expect(contents(page, ':image')).toEqual(Array(2).fill(`{{SITE_URL}}/og-${route}.png`))
  })

  it('is the same app', () => {
    const bodyOf = (html: string) => html.slice(html.indexOf('<body>'))
    expect(bodyOf(page)).toBe(bodyOf(index))
    expect(page).toContain('content="HowSure Tools"') // the name of the site
  })

  it('does not go unnoticed if index.html changes', () => {
    expect(() => previewPage('<title>x</title>', route)).toThrow('index.html has no')
  })
})

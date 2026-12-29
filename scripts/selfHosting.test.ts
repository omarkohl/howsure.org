import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'

const guide = readFileSync('docs/SELF-HOSTING.md', 'utf8')
const { version } = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }
const minor = version.replace(/\.\d+$/, '')

describe('docs/SELF-HOSTING.md', () => {
  it('names the image of the present version', () => {
    const tags = [...guide.matchAll(/image: ghcr\.io\/omarkohl\/howsure\.org:(\S+)/g)]
    expect(tags.length).toBeGreaterThan(0)
    for (const [, tag] of tags) expect(tag).toBe(minor)
  })

  it('explains the tag with the present version', () => {
    expect(guide).toContain(`\`${minor}\` gets the fixes of \`${minor}\``)
  })
})

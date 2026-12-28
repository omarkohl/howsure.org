import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'
import { releaseNotes } from './releaseNotes.ts'

const changelog = `# Changelog

## [Unreleased]

### Added

- Not yet

## [1.1.0] - 2027-02-01

### Added

- Something new

### Fixed

- Something old

## [1.1.0-beta.1] - 2027-01-20

### Added

- A try

## 1.0.0 - 2027-01-01

- The first

## [0.9.0] - 2026-01-01

[Unreleased]: https://example.org/compare/v1.1.0...HEAD
[1.1.0]: https://example.org/v1.1.0
`

describe('releaseNotes', () => {
  it('gives the section of the version, without its heading', () => {
    expect(releaseNotes(changelog, 'v1.1.0')).toBe(
      '### Added\n\n- Something new\n\n### Fixed\n\n- Something old'
    )
    expect(releaseNotes(changelog, 'v1.0.0')).toBe('- The first')
  })

  it('does not take a prerelease for its release', () => {
    expect(releaseNotes(changelog, 'v1.1.0-beta.1')).toBe('### Added\n\n- A try')
  })

  it.each(['v1.2.0', 'v1.1', 'v1.1.0-beta', 'v1x0.0', 'vUnreleased'])(
    'refuses %s, which has no section',
    tag => expect(() => releaseNotes(changelog, tag)).toThrow(/CHANGELOG\.md has no section/)
  )

  it('refuses an empty section', () => {
    expect(() => releaseNotes(changelog, 'v0.9.0')).toThrow(/is empty/)
  })

  it('finds the first release in the real file', () => {
    expect(releaseNotes(readFileSync('CHANGELOG.md', 'utf8'), 'v1.0.0')).toContain('### Added')
  })
})

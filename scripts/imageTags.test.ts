import { describe, expect, it } from 'vitest'
import { imageTags } from './imageTags.ts'

const tags = (tag: string, published: string[] = [tag], isPrerelease = false) =>
  imageTags('Owner/HowSure.org', { tag, isPrerelease }, published).map(name =>
    name.replace('ghcr.io/owner/howsure.org:', '')
  )

describe('imageTags', () => {
  it('names the image in lower case, as registries want it', () => {
    expect(imageTags('Owner/HowSure.org', { tag: 'v1.0.0', isPrerelease: true }, [])).toEqual([
      'ghcr.io/owner/howsure.org:1.0.0',
    ])
  })

  it('moves the short tag and latest to the highest version', () => {
    expect(tags('v1.0.0')).toEqual(['1.0.0', '1.0', 'latest'])
    expect(tags('1.10.0', ['v1.9.3', '1.10.0', 'v1.2.10'])).toEqual(['1.10.0', '1.10', 'latest'])
  })

  it('does not move latest back for a fix of an older version', () => {
    expect(tags('v1.2.4', ['v1.3.0', 'v1.2.3', 'v1.2.4'])).toEqual(['1.2.4', '1.2'])
  })

  it('moves nothing back if an old run is repeated', () => {
    expect(tags('v1.2.9', ['v1.2.9', 'v1.2.10'])).toEqual(['1.2.9'])
  })

  it('gives a prerelease only its own number, and does not count others', () => {
    expect(tags('v1.3.0-beta.1')).toEqual(['1.3.0-beta.1'])
    expect(tags('v1.3.0', ['v1.3.0'], true)).toEqual(['1.3.0'])
    expect(tags('v1.2.3', ['v1.2.3', 'v2.0.0-rc.1', 'something'])).toEqual([
      '1.2.3',
      '1.2',
      'latest',
    ])
  })

  it.each(['1.2', 'v1.2.3.4', 'release', 'v01.2.3', 'v1.2.3-', 'v1.2.3 x', 'v1.2.3\nx'])(
    'refuses %j',
    tag => expect(() => tags(tag)).toThrow(/must look like v1\.2\.3/)
  )
})

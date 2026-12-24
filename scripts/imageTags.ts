import { pathToFileURL } from 'url'

interface Release {
  /** As on GitHub: v1.2.3 or v1.2.3-beta.1 */
  tag: string
  isPrerelease: boolean
}

const VERSION = /^v?((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))(-[0-9A-Za-z.-]+)?$/

const numbersOf = (version: string) => version.split('.').map(Number)
function compare(a: string, b: string): number {
  const [other, numbers] = [numbersOf(b), numbersOf(a)]
  return numbers.map((n, i) => n - other[i]).find(difference => difference !== 0) ?? 0
}

/**
 * The names of the image of a release. The short ones, 1.2 and latest, belong to the highest version: a
 * fix of an older one, or a run that is repeated later, must not take them back. `published` are the tags
 * of all releases that are no prereleases.
 */
export function imageTags(repository: string, release: Release, published: string[]): string[] {
  const [, version, suffix] = VERSION.exec(release.tag) ?? []
  if (!version) {
    throw new Error(
      `The tag of the release must look like v1.2.3 or v1.2.3-beta.1, not ${release.tag}`
    )
  }
  const tags = [version + (suffix ?? '')]
  if (!suffix && !release.isPrerelease) {
    const higher = published
      .map(tag => VERSION.exec(tag))
      .filter(match => match && !match[2] && compare(match[1], version) > 0)
      .map(match => match![1])
    const minor = version.replace(/\.\d+$/, '')
    if (!higher.some(other => other.startsWith(`${minor}.`))) tags.push(minor)
    if (higher.length === 0) tags.push('latest')
  }
  return tags.map(tag => `ghcr.io/${repository.toLowerCase()}:${tag}`)
}

// Prints the names, one in each line. The published tags are the other arguments.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [repository, tag, isPrerelease, ...published] = process.argv.slice(2)
  try {
    console.log(
      imageTags(repository, { tag, isPrerelease: isPrerelease === 'true' }, published).join('\n')
    )
  } catch (error) {
    console.error(`::error::${(error as Error).message}`)
    process.exit(1)
  }
}

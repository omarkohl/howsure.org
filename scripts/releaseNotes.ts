import { readFileSync } from 'fs'
import { pathToFileURL } from 'url'

/** What CHANGELOG.md says about the version of the tag, without the heading and the links at the end */
export function releaseNotes(changelog: string, tag: string): string {
  const version = tag.replace(/^v/, '')
  const lines = changelog.split('\n')
  const start = /^\d/.test(version)
    ? lines.findIndex(line => /^## +\[?([^\]\s]+)/.exec(line)?.[1] === version)
    : -1
  if (start < 0) throw new Error(`CHANGELOG.md has no section "## [${version}] - <date>"`)
  const rest = lines.slice(start + 1)
  const end = rest.findIndex(line => /^## |^\[[^\]]+\]: /.test(line))
  const notes = (end < 0 ? rest : rest.slice(0, end)).join('\n').trim()
  if (!notes) throw new Error(`The section of ${version} in CHANGELOG.md is empty`)
  return notes
}

// Prints the notes of the tag
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    console.log(releaseNotes(readFileSync('CHANGELOG.md', 'utf8'), process.argv[2] ?? ''))
  } catch (error) {
    console.error(`::error::${(error as Error).message}`)
    process.exit(1)
  }
}

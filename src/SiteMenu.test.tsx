import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SiteMenu from './SiteMenu'

const REPO = 'https://github.com/omarkohl/howsure.org'

beforeEach(() => {
  vi.stubGlobal('__REPO_URL__', REPO)
  vi.stubGlobal('__COMMIT_DATE__', '2027-01-02')
  vi.stubGlobal('__COMMIT_HASH__', 'abcd1234')
})
afterEach(() => vi.unstubAllGlobals())

async function open() {
  render(<SiteMenu current="landing" groups={[]} />)
  await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
}
const link = (name: string) => screen.getByRole('link', { name })

it('links to the code, and to the notes of the release', async () => {
  vi.stubGlobal('__VERSION__', '1.2.3')
  await open()
  expect(link('1.2.3')).toHaveAttribute('href', `${REPO}/releases/tag/v1.2.3`)
  expect(link('GitHub')).toHaveAttribute('href', REPO)
  expect(link('Report a bug')).toHaveAttribute('href', `${REPO}/issues`)
})

it('names the commit if the build is no release', async () => {
  await open()
  expect(link('2027-01-02 (abcd1234)')).toHaveAttribute('href', `${REPO}/commit/abcd1234`)
})

it('has no links without a repository', async () => {
  vi.stubGlobal('__REPO_URL__', '')
  vi.stubGlobal('__VERSION__', '1.2.3')
  await open()
  expect(screen.getByText(/1\.2\.3/)).toBeVisible()
  expect(screen.queryByRole('link')).not.toBeInTheDocument()
})

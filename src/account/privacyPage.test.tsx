import { afterEach, beforeEach, expect, it, onTestFinished } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { heading, logIn, startFakeServer, visit, goByMenu } from '../test/fakeServer'

let stop: () => void
beforeEach(() => {
  stop = startFakeServer()
})
afterEach(() => {
  stop()
})

const TITLE = 'Accounts and privacy'
const footer = () => within(screen.getByRole('contentinfo'))

it('is one click away before the login, and in the footer for visitors', async () => {
  await visit('/login')
  await userEvent.click(
    within(screen.getByRole('main')).getByRole('link', { name: 'who can read it' })
  )
  await heading(TITLE)
  await waitFor(() => expect(document.title).toBe(`${TITLE} – HowSure Tools`))
  expect(footer().getByRole('link', { name: TITLE })).toHaveAttribute('aria-current', 'page')
})

it('can be read with an account too', async () => {
  logIn()
  await visit('/')
  await goByMenu(TITLE)
  await heading(TITLE)
})

it('says that whoever runs the site can read everything', async () => {
  await visit('/privacy')
  await heading(TITLE)
  expect(screen.getByText(/whoever runs this site can read all of it/)).toBeInTheDocument()
})

it('says how an admin could read an account, and what the notice is worth', async () => {
  await visit('/privacy')
  await heading(TITLE)
  const part = screen
    .getByRole('heading', { name: 'What can whoever runs this site do?' })
    .closest('section')!
  expect(part).toHaveTextContent(/by changing the program/)
  expect(part).toHaveTextContent(/the codes to log in, and so log in as you/)
  expect(part).toHaveTextContent(/another email address.*a notice. But a mail can get lost/)
})

it('says what others in a wager see, and what stays of invitations and blocks', async () => {
  await visit('/privacy')
  await heading(TITLE)
  const about = (name: string) =>
    screen.getByRole('heading', { name }).closest('section')!.textContent
  const others = about('What do the others in a wager see?')
  expect(others).toMatch(/Until a wager starts, the others see only whether you have answered/)
  expect(others).toMatch(/Nobody sees the numbers and notes that you saved for yourself/)
  expect(others).toMatch(/who agrees, does not agree or has not answered/)
  const stored = about('What does the server store?')
  expect(stored).toMatch(/Whether you agree to a proposed result/)
  expect(stored).toMatch(/Whose invitation or proposal it was.*for a day/)
  expect(stored).toMatch(
    /Of an email address that you type there, only a code.*is kept once the mail is sent/
  )
  expect(stored).toMatch(/Whom you have blocked/)
  expect(stored).toMatch(
    /If you change your username, a code that is made from the old one.*stays for good/
  )
  expect(stored).toMatch(/Your groups: their names, who is in them/)
  expect(about('What do the others in a group see?')).toMatch(
    /Your name and username.*Nothing of your predictions and wagers, unless it is shared.*now or later/
  )
  expect(about('Which mails do I get?')).toMatch(/invites you to a wager.*works for 90 days/)
  const group = about('What do the others in a group see?')
  expect(group).toMatch(/If you delete one of these numbers, they see that there was one/)
  expect(group).toMatch(/those of a wager that never started/)
  expect(group).toMatch(/they go on seeing the earlier one/)
  expect(group).toMatch(/you have withdrawn one and when, but not which one/)
  expect(group).toMatch(
    /A wager, if everybody in it agrees.*Before the start, they see what it is about and who has made it, but no numbers/
  )
  expect(group).toMatch(/Your average scores in the rankings.*only what is shared with the group/)
  const deletion = about('Can I take my data with me, or delete it?')
  expect(about('Which mails do I get?')).toMatch(/proposes the result of a wager.*after 5 days/)
  expect(deletion).toMatch(/They keep it with your numbers/)
})

it('names all places that hold something after a deletion or a logout elsewhere', async () => {
  await visit('/privacy')
  await heading(TITLE)
  const about = (name: string) =>
    within(screen.getByRole('heading', { name }).closest('section')!)
      .getAllByText(/./)
      .map(part => part.textContent)
      .join(' ')
  const deletion = about('Can I take my data with me, or delete it?')
  expect(deletion).toMatch(/backups/)
  expect(deletion).toMatch(/other devices/)
  expect(deletion).toMatch(
    /devices of others.*your name.*up to date, or deleted, when they use this app there again/
  )
  expect(deletion).toMatch(
    /Nobody can take your username again, nor an earlier one.*a code that is made from each name/
  )
  expect(deletion).toMatch(/For a day, a code that is made from your address/)
  expect(about('What stays on my device?')).toMatch(/Your names .* until you log out there/)
  expect(about('Which mails do I get?')).toMatch(/somebody else types your address/)
})

it('names the analytics only if the page has them', async () => {
  const { unmount } = await visit('/privacy')
  await heading(TITLE)
  expect(screen.getByText(/does not count its visits/)).toBeInTheDocument()
  expect(screen.queryByText(/GoatCounter/)).not.toBeInTheDocument()
  unmount()

  // As the server or the build puts it into the page
  const script = document.createElement('script')
  script.dataset.goatcounter = 'https://howsure.goatcounter.com/count'
  document.head.append(script)
  onTestFinished(() => script.remove())
  await visit('/privacy')
  await heading(TITLE)
  expect(screen.getByRole('link', { name: /GoatCounter/ })).toBeInTheDocument()
  expect(screen.queryByText(/does not count its visits/)).not.toBeInTheDocument()
})

it('answers in the FAQ of the calculator what the server stores', async () => {
  await visit('/wager#faq=data-storage')
  const faq = within(await screen.findByRole('dialog'))
  expect(faq.getByText(/Only what you save in an account/)).toBeInTheDocument()
  expect(faq.getByRole('link', { name: TITLE })).toHaveAttribute('href', '/privacy')
})

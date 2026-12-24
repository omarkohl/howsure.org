import type { ReactNode } from 'react'
import { Page } from './ui'

/** Must say what the code does: whoever changes what is stored, sent or deleted changes this too. */
export default function PrivacyPage() {
  return (
    <Page title="Accounts and privacy">
      <Question title="Do I need an account?">
        <p>
          No. The wager calculator and “How sure are you?” work without one. What you enter there
          stays in your browser, and a link that you share holds everything itself.
        </p>
      </Question>
      <Question title="What is an account for?">
        <p>
          It keeps your predictions and wagers, for all your devices. You can change your mind as
          often as you like, and see later how good your predictions were.
        </p>
      </Question>
      <Question title="What does it cost?">
        <p>Nothing. There are no ads either.</p>
      </Question>
      <Question title="Who can read what I save?">
        <p>
          Only you, with one exception: whoever runs this site can read all of it. So do not write
          down what they must not know.
        </p>
        <p>
          The other people in a wager are only names that you type. They get no mail and see
          nothing.
        </p>
      </Question>
      <Question title="What does the server store?">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Your email address, your username, your name if you give one, and what you save:
            predictions with all their numbers and notes, wagers with names and bets, and the
            results, with the time of each. If it had to wait for a connection, that is also when
            you made it, as your device says. That time counts, and both are shown. It stays until
            you delete it.
          </li>
          <li>
            When each device that is logged in was last here. After 90 days without a visit it is
            logged out, and this is deleted.
          </li>
          <li>
            That it sent you a mail, and when: for a day if the mail had a code, for 90 days if it
            was a reminder. If you ask for a mail but never log in, your address is deleted after a
            day.
          </li>
        </ul>
        <p>
          To limit the number of mails, the server also counts by IP address, but never stores that.
          What else is logged about visits is up to whoever runs this site.
        </p>
      </Question>
      <Question title="Which mails do I get?">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            A code when you log in, change your address or delete your account, and a notice to the
            old address after a change.
          </li>
          <li>
            A reminder on the day on which you expect a result. It says the day, but not what you
            predicted. You can turn reminders off under “Account” or with the link in the mail.
          </li>
          <li>
            If somebody else types your address, perhaps by mistake: their code, or a notice that
            your address has an account already. Nothing happens without the code from your mailbox.
          </li>
        </ul>
        <p>Nothing else. Mail providers can read these mails.</p>
      </Question>
      <Question title="What stays on my device?">
        <p>
          While you are logged in, the browser keeps your names, a copy of what is open and of
          everything that you have opened, to use it without a connection, and what you have typed
          but not saved, or saved without a connection. Whoever can use this browser can read it,
          also long after your last visit.
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong>Log out</strong> deletes all of that. Only settings stay, such as the last
            stakes.
          </li>
          <li>
            <strong>Log out on all devices</strong> does the same here. The other devices delete
            their copies as soon as somebody opens the site there with a connection. Your names and
            what was typed there but has not reached the server stay, the text hidden, until you log
            out there.
          </li>
        </ul>
        <p>The only cookie keeps you logged in.</p>
      </Question>
      <Question title="What if I lose my mailbox?">
        <p>
          Change your address under “Account” on a device that is still logged in. That needs a code
          from the new mailbox, but nothing from the old one. If you are not logged in anywhere,
          only whoever runs this site can help.
        </p>
      </Question>
      <Question title="Can I take my data with me, or delete it?">
        <p>
          Both, under “Account”. You can download one file with everything. If you delete the
          account, the server deletes everything in it at once, and nobody can bring it back. It can
          stay for longer only in two places:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>In the backups of this site, until whoever runs it deletes them.</li>
          <li>
            On your other devices, as after “Log out on all devices”. To delete it there too, log
            out on each of them.
          </li>
        </ul>
      </Question>
      <Question title="Who else hears of my visit?">
        {import.meta.env.VITE_GOATCOUNTER_SITE ? (
          <p>
            This site counts its visits with{' '}
            <a
              href="https://www.goatcounter.com/help/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-700 underline"
            >
              GoatCounter
            </a>
            . It learns which kind of page you open, but never which prediction. It also learns
            which site you come from, how wide your screen is, your browser and your country.
          </p>
        ) : (
          <p>This site does not count its visits.</p>
        )}
        <p>
          The font of some headings comes from Google, which sees your IP address when your browser
          loads it.
        </p>
      </Question>
    </Page>
  )
}

function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 space-y-3 text-gray-700">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      {children}
    </section>
  )
}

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
          often as you like, and see later how good your predictions were. You can also bet with
          others who have an account: everybody enters their own numbers.
        </p>
      </Question>
      <Question title="What does it cost?">
        <p>Nothing. There are no ads either.</p>
      </Question>
      <Question title="Who can read what I save?">
        <p>
          Predictions: only you. Wagers with people who have an account: they too, as the next
          answer says. Being in a group with somebody shows them none of it. And whoever runs this
          site can read all of it. So do not write down what they must not know.
        </p>
      </Question>
      <Question title="What do the others in a wager see?">
        <ul className="list-disc space-y-1 pl-5">
          <li>Somebody whose name you only type gets no mail and sees nothing.</li>
          <li>
            Whoever opens the link of an invitation sees your name and username. After a login they
            see what the wager is about, who takes part and who else is invited, and how many
            earlier rounds there were, but no numbers and amounts.
          </li>
          <li>
            All who take part see whom you have invited, by the username or name that you have
            typed, and who does not want to take part.
          </li>
          <li>
            Until a wager or a new round of it starts, the others see only whether you have
            answered. After that, all who take part see the numbers, the amount and the note of your
            answer, and that stays so. Whoever joins for a later round sees them too, once it has
            started.
          </li>
          <li>
            If somebody proposes a result, to cancel a round, or to change the text of a wager, all
            who take part see who does it, what they propose, and who agrees, does not agree or has
            not answered.
          </li>
          <li>
            When all have agreed to another text, everybody in the wager goes on seeing the earlier
            ones, also those who join later. What you changed before somebody else had joined,
            nobody sees.
          </li>
          <li>
            Nobody sees the numbers and notes that you saved for yourself, before or after it. If
            you make your own copy of a wager, only you see that, and what is in it. If you leave a
            wager, the others in it see that you have left.
          </li>
          <li>Nobody sees your email address.</li>
          <li>
            If you invite somebody by email address or username, the site does not tell you whether
            they have an account. Nor does it tell people that you have blocked them.
          </li>
        </ul>
      </Question>
      <Question title="What do the others in a group see?">
        <p>
          Your name and username, whether you are an admin, and the order in which people have
          joined. Nothing of your predictions and wagers. If you leave, you are gone from the list.
          Only people in the group can see that it exists: whoever has its link sees the name of the
          group and who is in it after a login. Somebody whom you have blocked can be in the same
          group, and you see each other there.
        </p>
      </Question>
      <Question title="What does the server store?">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Your email address, your username, your name if you give one, and what you save:
            predictions with all their numbers and notes, wagers with names and bets, and the
            results, with the time of each. If it had to wait for a connection, that is also when
            you made it, as your device says. That time counts, and both are shown. It stays until
            you delete it. A wager that others with an account have joined can only go with all of
            the accounts.
          </li>
          <li>
            Whom you invite: the username or the name that you type, with the link, and which
            account it was if there is one. An email address that you type there is not stored. This
            goes with the wager.
          </li>
          <li>
            Whether you agree to a proposed result, to cancel a round or to another text, until that
            is decided or withdrawn. After that, only the result stays, when a round was cancelled,
            the earlier texts, and that you once did not agree to a result.
          </li>
          <li>
            Who has to pay whom after a wager, and when somebody has marked it as received. The
            others in the wager see that. The site moves no money, and knows nothing about how you
            pay.
          </li>
          <li>Whom you have blocked, until you undo it or one of the two accounts is deleted.</li>
          <li>
            Your groups: their names, who is in them and since when, who is an admin, and the link
            to join. When you leave, or an admin removes you, nothing of you stays there. With the
            last person the group is deleted.
          </li>
          <li>
            When each device that is logged in was last here. After 90 days without a visit it is
            logged out, and this is deleted.
          </li>
          <li>
            That it sent you a mail, and when: for a day if the mail had a code, for 90 days if it
            was a reminder, about an invitation, a new round or a proposed result. If the result is
            not decided by then, until it is. Whose invitation or proposal it was, and how many
            people you have invited, for a day.
          </li>
          <li>If you ask for a mail but never log in, your address is deleted after a day.</li>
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
            predicted.
          </li>
          <li>
            When somebody invites you to a wager, or proposes a new round of one in which you take
            part. It has their username, but not what it is about.
          </li>
          <li>
            When somebody proposes the result of a wager in which you take part, and a reminder
            after 5 days if you have not answered. They say who it was and whether 7 days without an
            answer count as a yes, but not what the wager is about.
          </li>
          <li>
            If somebody else types your address, perhaps by mistake: their code, or a notice that
            your address has an account already. Nothing happens without the code from your mailbox.
          </li>
        </ul>
        <p>
          Nothing else. You can turn reminders, mails about invitations and new rounds, and mails
          about proposed results off, each on their own, under “Account” or with the link in each of
          them, which works for 90 days. Mail providers can read these mails.
        </p>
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
          account, the server deletes everything in it at once, and nobody can bring it back. Only
          this stays for longer:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            A group goes on without you. If you were its only admin, whoever has been in it for the
            longest time becomes admin.
          </li>
          <li>
            A wager that others with an account take part in belongs to them too. They keep it with
            your numbers and amount, but without your name and notes. If it has not started, your
            numbers go.
          </li>
          <li>
            If somebody has typed your username to invite you, and you have not joined, they see
            what they have typed until the wager starts or ends.
          </li>
          <li>
            Nobody can take your username again, so that nobody is mistaken for you. For that, the
            server keeps a code that is made from the name, but not whose it was. The name cannot be
            read from it. Somebody who has the data can only try out names, and see whether there
            was such an account.
          </li>
          <li>
            For a day, a code that is made from your address. With it the server counts the mails
            that you have got or caused, and the people you have invited, as there are limits. Your
            address cannot be read from it.
          </li>
          <li>The backups of this site, until whoever runs it deletes them.</li>
          <li>
            What is on your other devices, as after “Log out on all devices”. To delete it there
            too, log out on each of them.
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

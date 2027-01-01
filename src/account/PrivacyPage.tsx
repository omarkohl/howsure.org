import Trans from '../i18n/Trans'
import { t } from '../i18n'
import type { ReactNode } from 'react'
import Link from '../Link'
import { Page } from '../ui'

/** Must say what the code does: whoever changes what is stored, sent or deleted changes this too. */
export default function PrivacyPage() {
  return (
    <Page title={t('Accounts and privacy')}>
      <Question title={t('Do I need an account?')}>
        <p>
          {t(
            'No. The wager calculator and “How sure are you?” work without one. What you enter there stays in your browser, and a link that you share holds everything itself.'
          )}
        </p>
      </Question>
      <Question title={t('What is an account for?')}>
        <p>
          {t(
            'It keeps your predictions and wagers, for all your devices. You can change your mind as often as you like, and see later how good your predictions were. You can also bet with others who have an account: everybody enters their own numbers.'
          )}
        </p>
      </Question>
      <Question title={t('What does it cost?')}>
        <p>{t('Nothing. There are no ads either.')}</p>
      </Question>
      <Question title={t('Who can read what I save?')}>
        <p>
          {t(
            'Predictions: only you. Wagers with people who have an account: they too, as the next answer says. Being in a group with somebody shows them none of it, unless it is shared with the group. And whoever runs this site can read all of it, as the next answer says.'
          )}
        </p>
      </Question>
      <Question title={t('What can whoever runs this site do?')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            {t(
              'They can read everything that the server stores, with the tools of the server, or by changing the program. That includes private predictions and email addresses. So do not write down what they must not know.'
            )}
          </li>
          <li>
            {t(
              'They can see the mails that the site sends, also the codes to log in, and so log in as you.'
            )}
          </li>
          <li>
            {t(
              'They can choose admins of the site. The app shows these only totals, such as how many accounts, wagers and predictions there are, not what is in them or whose they are.'
            )}
          </li>
          <li>
            {t(
              'An admin can give your account another email address, for example if you have lost your mailbox. Whoever has that address can log in as you and read everything. You are logged out on all devices, and your old address gets a notice. But a mail can get lost. If you are suddenly logged out and cannot log in any more, ask what has happened.'
            )}
          </li>
          <li>
            {t(
              'An admin can make a member of a group its admin. That does not show the group to them.'
            )}
          </li>
        </ul>
      </Question>
      <Question title={t('What do the others in a wager see?')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>{t('Somebody whose name you only type gets no mail and sees nothing.')}</li>
          <li>
            {t(
              'Whoever opens the link of an invitation sees your username. After a login they see what the wager is about, who takes part and who else is invited, but no numbers and amounts.'
            )}
          </li>
          <li>
            {t(
              'Whoever opens the link of a guest and logs in sees all wagers of yours with that guest: what they are about, when they were made, who takes part, and the numbers and amounts that you have typed for the guest. The link of an invitation shows them too, if you have invited the person under the same name.'
            )}
          </li>
          <li>
            {t(
              'All who take part see whom you have invited, by the username or name that you have typed, and who does not want to take part.'
            )}
          </li>
          <li>
            {t(
              'Until a wager starts, the others see only whether you have answered. After that, all who take part see the numbers, the amount and the note of your answer, and that stays so.'
            )}
          </li>
          <li>
            {t(
              'If somebody proposes a result, to cancel the wager, to change the text of a wager, or who sees it, all who take part see who does it, what they propose, and who agrees, does not agree or has not answered. Whoever does not answer for 7 days agrees, except to cancel the wager or to a public link.'
            )}
          </li>
          <li>
            {t(
              'When all have agreed to another text, everybody in the wager goes on seeing the earlier ones, also those who join later. What you changed before somebody else had joined, nobody sees.'
            )}
          </li>
          <li>
            {t(
              'Nobody sees the numbers and notes that you saved for yourself, before or after it, unless you share them with a group. If you make your own copy of a wager, the others in it do not see that, or what is in it. Only the groups with which you share your numbers do, also what you add there. If you leave a wager, the others in it see that you have left.'
            )}
          </li>
          <li>
            {t(
              'Whoever has the public link of a prediction or wager can read it without an account: the text, the numbers with their times, the amounts, the result and who has paid, with your display name, but never your username or picture. In a wager, all with an account have to agree before there is one, and each of them can end it at any time.'
            )}
          </li>
          <li>{t('Nobody sees your email address.')}</li>
          <li>
            {t(
              'Your name and your picture are only for people who are in a group with you, or were in a wager with you that has started. Everybody else sees your username, for example in an invitation.'
            )}
          </li>
          <li>
            {t(
              'Whoever has an account can find out whether somebody has a username. If you invite somebody by email address, the site does not tell you whether they have an account. Nor does it tell people that you have blocked them.'
            )}
          </li>
        </ul>
      </Question>
      <Question title={t('What do the others in a group see?')}>
        <p>
          {t(
            'Your name and username, whether you are an admin, and the order in which people have joined. Whoever has the link of the group, or is invited by an admin, sees its name and who is in it after a login. The admins see who is invited and has not joined. Nothing of your predictions and wagers, unless it is shared with the group. All who are in the group, now or later, see what is shared:'
          )}
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            {t(
              'A prediction, if you share it: the question, all your numbers with their notes and times, also those that you add later, those of a wager, and those of a wager that never started, and the result. If it is part of a wager, they see nothing of the wager and of the others in it.'
            )}
          </li>
          <li>
            {t(
              'If you delete one of these numbers, they see that there was one and from when, but not what it was. If you take the prediction back or delete it, they see that you have withdrawn one and when, but not which one.'
            )}
          </li>
          <li>
            {t(
              'The device of somebody who has opened it before keeps a copy, until they use this app there again with a connection. The same is true after you leave the group.'
            )}
          </li>
          <li>
            {t(
              'A wager, if everybody in it agrees: all who take part and guests with their numbers, amounts and notes, the result, who does not agree to it, and who has paid. If its text changes after that, they go on seeing the earlier one. You see its groups, their names and how many people are in them, before you join. Before the start, they see what it is about and who has made it, but no numbers. The groups of a wager change only if everybody in it agrees.'
            )}
          </li>
          <li>
            {t(
              'Your average scores in the rankings, and how many results they are made of. They use only what is shared with the group, so you are in them without a score if you share nothing.'
            )}
          </li>
          <li>
            {t(
              'If you leave the group, your predictions are gone from it. A wager stays there if somebody else in it is in the group.'
            )}
          </li>
          <li>
            {t(
              'Somebody whom you have blocked can be in the same group. You see each other there.'
            )}
          </li>
        </ul>
      </Question>
      <Question title={t('What does the server store?')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            {t(
              'Your email address, your username, your name and your picture if you give them, your language, your last stakes and how you like to use the app, and what you save: predictions with all their numbers and notes, wagers with names and stakes, and the results, with the time of each. If it had to wait for a connection, that is also when you made it, as your device says. That time counts, and both are shown. It stays until you delete it. A wager that others with an account have joined can only go with all of the accounts.'
            )}
          </li>
          <li>
            {t(
              'If you change your username, a code that is made from the old one, so that nobody can take it. It does not say whose it was, and stays for good.'
            )}
          </li>
          <li>
            {t(
              'Whom you invite: the username or the name that you type, with the link, and which account it was if there is one. Of an email address that you type there, only a code that is made from it is kept once the mail is sent, for 90 days, as there are limits for such mails. This goes with the wager. If somebody does not take part, or has not answered in time, that name stays with the claim until you close the message about it.'
            )}
          </li>
          <li>
            {t(
              'Whether you agree to a proposed result, to cancel the wager, to another text or to a group that sees the wager, until that is decided or withdrawn. After that, only the result stays, when the wager was cancelled, the earlier texts, the groups that see the wager, and that you once did not agree to a result.'
            )}
          </li>
          <li>
            {t(
              'Who has to pay whom after a wager, and when somebody has marked it as received. The others in the wager see that. The site moves no money, and knows nothing about how you pay.'
            )}
          </li>
          <li>
            {t('Whom you have blocked, until you undo it or one of the two accounts is deleted.')}
          </li>
          <li>
            {t(
              'Your groups: their names, who is in them and since when, who is an admin, the link to join, who is invited, by the username or the name that an admin has typed, what is shared with them since when, and when you have deleted or taken back something that was shared. When you leave, or an admin removes you, only wagers stay in which others of the group take part. With the last person the group is deleted.'
            )}
          </li>
          <li>
            {t(
              'When each device that is logged in was last here. After 90 days without a visit it is logged out, and this is deleted.'
            )}
          </li>
          <li>
            {t(
              'That it sent you a mail, and when: for a day if the mail had a code, for 90 days if it was a reminder, about an invitation, a proposed result or another question. If that is not decided by then, until it is. Whose invitation or proposal it was, and how many people you have invited, for a day.'
            )}
          </li>
          <li>
            {t('If you ask for a mail but never log in, your address is deleted after a day.')}
          </li>
          <li>
            {t(
              'A mail that has not gone out yet, with its address and its text, until it is sent: at most 15 minutes with a code, a day for an invitation to an email address, and three days for a notice.'
            )}
          </li>
          <li>
            {t(
              'What the app has told you about, as long as what it is about is there. What you have marked as read, for 30 days.'
            )}
          </li>
          <li>
            {t(
              'If you turn on notifications on a device: the address and the keys with which the service of its browser takes messages for it, until you turn them off or are logged out there. That service, for example of Google, Mozilla or Apple, learns that the site sends you something and when, but cannot read it.'
            )}
          </li>
        </ul>
        <p>
          {t(
            'To limit the number of mails, the server also counts by IP address, but never stores that. What else is logged about visits is up to whoever runs this site.'
          )}
        </p>
      </Question>
      <Question title={t('Which mails do I get?')}>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            {t(
              'A code when you log in, change your address or delete your account, and a notice to the old address after a change, also if an admin has made it.'
            )}
          </li>
          <li>
            {t(
              'A reminder on the day on which you expect a result. It says the day, but not what you predicted.'
            )}
          </li>
          <li>
            {t(
              'When somebody invites you to a wager or a group. It has their username, but not what it is about.'
            )}
          </li>
          <li>
            {t(
              'When somebody proposes the result of a wager in which you take part, another text for it or who sees it, and a reminder after 5 days if you have not answered. They say who it was and whether 7 days without an answer count as a yes, but not what the wager is about.'
            )}
          </li>
          <li>
            {t(
              'If somebody else types your address, perhaps by mistake: their code, or a notice that your address has an account already. Nothing happens without the code from your mailbox.'
            )}
          </li>
        </ul>
        <p>
          {t(
            'Nothing else. You can turn reminders, mails about invitations, and mails about results and other questions off, each on their own, under “Account” or with the link in each of them, which works for 90 days. Mail providers can read these mails.'
          )}
        </p>
      </Question>
      <Question title={t('What stays on my device?')}>
        <p>
          {t(
            'While you are logged in, the browser keeps your names, a copy of what is open and of everything that you have opened, to use it without a connection, and what you have typed but not saved, or saved without a connection. That includes what others share with your groups, until your browser hears that they do not any more. Whoever can use this browser can read it, also long after your last visit.'
          )}
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <Trans
              text="{logOut} deletes all of that. Only settings stay, such as the language and the last stakes."
              logOut={<strong>{t('Log out')}</strong>}
            />
          </li>
          <li>
            <Trans
              text="{logOut} does the same here. The other devices delete their copies as soon as somebody opens the site there with a connection. Your names and what was typed there but has not reached the server stay, the text hidden, until you log out there."
              logOut={<strong>{t('Log out on all devices')}</strong>}
            />
          </li>
        </ul>
        <p>{t('The only cookie keeps you logged in.')}</p>
      </Question>
      <Question title={t('What if I lose my mailbox?')}>
        <p>
          {t(
            'Change your address under “Account” before you lose it: that needs a code from the present mailbox and one from the new one, so that nobody can take over your account with a device of yours. Your other devices are logged out then. Without the mailbox, only an admin of this site can help.'
          )}
        </p>
        <p>
          <Link to="contact" className="text-blue-700 underline">
            {t('Who runs this site?')}
          </Link>
        </p>
      </Question>
      <Question title={t('Can I take my data with me, or delete it?')}>
        <p>
          {t(
            'Both, under “Account”. You can download one file with everything. If you delete the account, the server deletes everything in it at once, and nobody can bring it back. Only this stays for longer:'
          )}
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            {t(
              'A group goes on without you. If you were its only admin, whoever has been in it for the longest time becomes admin.'
            )}
          </li>
          <li>
            {t(
              'A wager that others with an account take part in belongs to them too. They keep it with your numbers and amount, but without your name and notes. If it has not started, your numbers go.'
            )}
          </li>
          <li>
            {t(
              'If somebody has typed your username to invite you, and you have not joined, they see what they have typed until the wager starts or ends.'
            )}
          </li>
          <li>
            {t(
              'Nobody can take your username again, nor an earlier one of yours, so that nobody is mistaken for you. For that, the server keeps a code that is made from each name, for good, but not whose it was. The name cannot be read from it. Somebody who has the data can only try out names, and see whether somebody has had one.'
            )}
          </li>
          <li>
            {t(
              'For a day, a code that is made from your address. With it the server counts the mails that you have got or caused, and the people you have invited, as there are limits. Your address cannot be read from it. If you have refused invitations by mail for an address, such a code of it stays, or nobody would know. Whoever runs this site could find out with that code whether an address is one of these, but not read the address.'
            )}
          </li>
          <li>{t('The backups of this site, until whoever runs it deletes them.')}</li>
          <li>
            {t(
              'The devices of others can hold copies with your name, numbers and notes. These are brought up to date, or deleted, when they use this app there again with a connection. A logout deletes all of them.'
            )}
          </li>
          <li>
            {t(
              'What is on your other devices, as after “Log out on all devices”. To delete it there too, log out on each of them.'
            )}
          </li>
        </ul>
      </Question>
      <Question title={t('Who else hears of my visit?')}>
        {/* The server or the build has put it into the page */}
        {document.querySelector('script[data-goatcounter]') ? (
          <p>
            <Trans
              text="This site counts its visits with {counter}. It learns which kind of page you open, but never which prediction. It also learns which site you come from, how wide your screen is, your browser and your country."
              counter={
                <a
                  href="https://www.goatcounter.com/help/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 underline"
                >
                  GoatCounter
                </a>
              }
            />
          </p>
        ) : (
          <p>{t('This site does not count its visits.')}</p>
        )}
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

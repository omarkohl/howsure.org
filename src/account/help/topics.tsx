import type { ReactNode } from 'react'
import { locale, t, type Text } from '../../i18n'
import Trans from '../../i18n/Trans'
import Link from '../../Link'

/**
 * How to use the app. The help page has all of them, and a small button beside a thing opens the one about it. Must say
 * what the app does: whoever changes that changes this too. Why one should bet at all is in the lessons.
 */
export const TOPIC_IDS = [
  'table',
  'stake',
  'hidden',
  'guests',
  'result',
  'reminder',
  'payments',
  'predictions',
  'groups',
  'score',
  'find',
  'devices',
] as const
export type TopicId = (typeof TOPIC_IDS)[number]

/** The server sends the reminders from then on: `DayBegun` in `server/internal/store/reminders.go`. */
const noonUtc = () =>
  new Date(new Date().setUTCHours(12, 0, 0, 0)).toLocaleTimeString(locale(), {
    hour: '2-digit',
    minute: '2-digit',
  })

interface Topic {
  title: Text
  Body: () => ReactNode
}

/** So that the example in the text is right, a test calculates it. */
export const EXAMPLE = { amount: 10, you: 80, ben: 40, ifYes: '3.20', ifNo: '4.80' }

export const TOPICS: Record<TopicId, Topic> = {
  table: {
    title: 'How do I start a wager?',
    Body: () => (
      <>
        <p>{t('Tap the people who take part. A tick shows who is in.')}</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>{t('You and others: a wager.')}</li>
          <li>{t('Only you: a prediction for yourself.')}</li>
          <li>{t('Only others: a wager between them, which you write down.')}</li>
        </ul>
        <p>{t('Somebody is missing? The seat with the plus finds or adds them.')}</p>
      </>
    ),
  },
  stake: {
    title: 'Who pays how much?',
    Body: () => (
      <>
        <p>
          {t(
            'Everybody says how likely it is, and how much they bet at most. The lowest amount counts for all, so nobody can lose more than they want.'
          )}
        </p>
        <p>
          {t(
            'The closer your number is to what happens, the better. The further apart the numbers are, the more is paid.'
          )}
        </p>
        <p className="rounded-xl bg-blue-50 px-4 py-3">
          {t(
            'For example: you say {you}%, Ben says {ben}%, and {amount} € are at stake. If it happens, Ben pays you {ifYes} €. If not, you pay Ben {ifNo} €.',
            EXAMPLE
          )}
        </p>
      </>
    ),
  },
  hidden: {
    title: 'When do the others see my number?',
    Body: () => (
      <>
        <p>
          {t(
            'Only when all have answered. Then the wager starts, and everybody in it sees all numbers and amounts at the same time. So nobody can adapt their number to yours.'
          )}
        </p>
        <p>{t('Until then you can change your answer. After the start it is fixed.')}</p>
      </>
    ),
  },
  guests: {
    title: 'What is a guest?',
    Body: () => (
      <>
        <p>
          {t(
            'Somebody without an account. You type in their name and what they say, or hand them your device. Faces of guests have a dashed edge.'
          )}
        </p>
        <p>
          {t(
            'Does a guest want to join later? Send them the link from the wager. When they log in with it, their earlier wagers with you come along.'
          )}
        </p>
      </>
    ),
  },
  result: {
    title: 'How does a wager end?',
    Body: () => (
      <>
        <p>
          {t(
            'One of you chooses “Resolve” and says what happened. You do not have to meet for that. With guests only, it counts at once.'
          )}
        </p>
        <p>
          {t(
            'Others with an account are asked whether they agree. Whoever does not answer for 7 days agrees. If somebody does not agree, talk about it and propose something else.'
          )}
        </p>
        <p>{t('Nobody can tell what happened? “No valid result” ends it, and nobody pays.')}</p>
      </>
    ),
  },
  reminder: {
    title: 'When does the reminder come?',
    Body: () => (
      <>
        <p>
          {t(
            'On the day itself, not after it: you get a mail within about an hour after {time} (12:00 UTC), when the day has begun everywhere on earth. If the result is not known yet, choose a later day, and you are reminded again.',
            { time: noonUtc() }
          )}
        </p>
        <p>
          {t(
            'In a wager, everybody with an account gets one. No mail comes if the result is already there or proposed, if numbers are still missing, or if you choose a day for which that time is over.'
          )}
        </p>
        <p>
          <Trans
            text="You can turn these mails off in your {page}. The start page shows in any case what waits for a result, from the beginning of the day."
            page={<Link to="account">{t('Account')}</Link>}
          />
        </p>
      </>
    ),
  },
  payments: {
    title: 'How do we pay each other?',
    Body: () => (
      <p>
        <Trans
          text="Outside of this app, as you like. {page} shows who owes whom. Whoever gets something marks it as received, then it is done."
          page={<Link to="payments">{t('Open payments')}</Link>}
        />
      </p>
    ),
  },
  predictions: {
    title: 'Can I use it alone?',
    Body: () => (
      <p>
        {t(
          'Yes. A prediction is a wager without others and without a stake. Update your number whenever you learn something new, and see later how good you were. You can also turn it into a wager.'
        )}
      </p>
    ),
  },
  groups: {
    title: 'Who can see a wager?',
    Body: () => (
      <>
        <p>
          {t(
            'The people in it, and the groups that you choose. A group sees the numbers only after the start.'
          )}
        </p>
        <p>
          {t(
            'You can choose a group only if everybody in the wager belongs to it. A wager never adds anybody to a group.'
          )}
        </p>
        <p>
          <Trans
            text="In {page} you make a group, and invite friends in the app or with a link."
            page={<Link to="groups">{t('My groups')}</Link>}
          />
        </p>
      </>
    ),
  },
  score: {
    title: 'What does the score say?',
    Body: () => (
      <>
        <p>
          {t(
            'How far your numbers were from what happened: 0 is perfect, 2 is the worst. Always saying 50% gives 0.5 for a question with two answers. So less than that means that you know something.'
          )}
        </p>
        <p>
          {t(
            'One result is mostly luck. After about twenty, the average begins to mean something.'
          )}
        </p>
      </>
    ),
  },
  find: {
    title: 'How do I find an old wager?',
    Body: () => (
      <>
        <p>
          {t('With a friend: tap them at the table, and you see what is open and what is over.')}
        </p>
        <p>
          <Trans
            text="Everything else: {page} has it all in one table, with search, filters and statistics. The icon at the top right opens it."
            page={<Link to="claims">{t('Wagers and predictions')}</Link>}
          />
        </p>
      </>
    ),
  },
  devices: {
    title: 'Does it work on all my devices?',
    Body: () => (
      <>
        <p>
          {t(
            'Yes, log in with the same email address. Without a connection you can still read, and write down something new. It is sent later.'
          )}
        </p>
        <p>
          <Trans
            text="In your {page} you choose keyboard shortcuts, your picture, how days are written, and whether the app starts with the table."
            page={<Link to="account">{t('Account')}</Link>}
          />
        </p>
      </>
    ),
  },
}

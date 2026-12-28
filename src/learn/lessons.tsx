import type { ReactNode } from 'react'
import { t, type Text } from '../i18n'
import Link from '../Link'
import { Exaggeration, Steps, TenThings } from './Parts'

/** Short texts about betting and good thinking. Each one opens where its question comes up. */

export const LESSON_IDS = [
  'why',
  'percent',
  'several',
  'find',
  'honest',
  'fair',
  'sure',
  'question',
  'wrong',
  'gambling',
  'epistemology',
  'hygiene',
] as const
/** The words that philosophers have for it */
export const FOR_THE_CURIOUS: readonly LessonId[] = ['epistemology', 'hygiene']
export type LessonId = (typeof LESSON_IDS)[number]

interface Lesson {
  title: Text
  /** In one line */
  short: Text
  Body: () => ReactNode
}

export const LESSONS: Record<LessonId, Lesson> = {
  why: {
    title: 'Why bet with friends?',
    short: 'Talk is cheap. A small stake makes us think.',
    Body: () => (
      <>
        <p>
          {t(
            'It costs nothing to say “I am sure”. With something at stake, even a cookie, we ask ourselves: am I really?'
          )}
        </p>
        <p>
          {t(
            'That is the point here. A wager shows who sees something that you do not see, and later who was closer to the truth. The amount does not matter much.'
          )}
        </p>
      </>
    ),
  },
  percent: {
    title: 'What does 70% mean?',
    short: 'A number for “maybe” that you can check later.',
    Body: () => (
      <>
        <TenThings />
        <p>
          {t(
            'One result cannot tell whether a number was good. Many can. If everything that you call 70% happens, you were not sure enough.'
          )}
        </p>
      </>
    ),
  },
  several: {
    title: 'What if there are more than two answers?',
    short: 'Then even your favorite is often wrong.',
    Body: () => (
      <>
        <p>
          {t(
            'Your favorite is the answer that you find most likely. You are wrong if any other answer happens, no matter which.'
          )}
        </p>
        <p className="rounded-xl bg-amber-50 p-3">
          {t(
            'For example, the weather on Sunday: sun 40%, clouds 35%, rain 25%. Sun is your favorite, but in 60% of such cases it is cloudy or it rains. So you expect to be wrong 6 times in 10.'
          )}
        </p>
        <p>
          {t(
            'That is no mistake. With many answers, one is rarely very sure. Only ask yourself whether it fits: would you be surprised if your favorite did not happen?'
          )}
        </p>
      </>
    ),
  },
  find: {
    title: 'How do I find my number?',
    short: 'Start with how often such things happen.',
    Body: () => (
      <>
        <Steps
          steps={[
            {
              title: 'Look from the outside.',
              text: 'How often do things like this happen? If 3 of the last 10 building projects were ready on time, start near 30%.',
            },
            {
              title: 'Then look at this case.',
              text: 'What is different here? Move the number, but only a little.',
            },
            {
              title: 'Imagine that you are wrong.',
              text: 'If a good reason comes to mind quickly, you are too sure.',
            },
          ]}
        />
        <p>
          <Link to="elicit">{t('Find your number by comparing it with a spinner')}</Link>
        </p>
      </>
    ),
  },
  honest: {
    title: 'Why is my honest number the best one?',
    short: 'Try it: to say more than you believe costs you.',
    Body: () => (
      <>
        <Exaggeration />
        <p>
          {t(
            'This is what the Brier score does, which decides who gets how much. No trick wins more, only knowing more.'
          )}
        </p>
      </>
    ),
  },
  fair: {
    title: 'Why not simply even odds?',
    short: 'Because two people are rarely equally sure.',
    Body: () => (
      <>
        <p>{t('You say 70%, Bob says 45%.')}</p>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-amber-50 p-3">
            <dt className="font-semibold">{t('Even odds, for 5 €')}</dt>
            <dd>{t('You expect to win 2.00 €, Bob expects only 0.50 €.')}</dd>
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <dt className="font-semibold">{t('With your numbers, for up to 10 €')}</dt>
            <dd>{t('Both of you expect to win the same: 0.63 €.')}</dd>
          </div>
        </dl>
        <p>
          {t(
            'And if you say 70% and Bob says 90%? With even odds, both want the same side, so there is no wager. Here there is one.'
          )}
        </p>
      </>
    ),
  },
  sure: {
    title: 'Why am I too sure?',
    short: 'Most people are, above all with hard questions.',
    Body: () => (
      <>
        <p>
          {t(
            'We remember the reasons for our opinion and forget to look for the others. That feels like knowledge.'
          )}
        </p>
        <p>
          {t('What helps: quick feedback, many small predictions, and friends who disagree.')}{' '}
          <Link to="stats">{t('See how sure you should be')}</Link>
        </p>
      </>
    ),
  },
  question: {
    title: 'What is a good question?',
    short: 'One that nobody needs to argue about later.',
    Body: () => (
      <Steps
        steps={[
          { title: 'It has an end.', text: 'Not “soon”, but “before 1 March”.' },
          {
            title: 'Anybody can check it.',
            text: 'Not “the party is good”, but “the last guest leaves after 2 o’clock”.',
          },
          {
            title: 'You disagree about it.',
            text: 'If all say 95%, look for another question.',
          },
        ]}
      />
    ),
  },
  wrong: {
    title: 'Was I wrong?',
    short: 'One surprise can be bad luck. Ten are a pattern.',
    Body: () => (
      <>
        <p>
          {t(
            'You said 90% and it did not happen? That alone is no mistake: it should happen 1 time in 10.'
          )}
        </p>
        <p>
          {t(
            'Ask two questions. Did somebody else see it coming, and what did they know? And how often does this happen to you at 90%?'
          )}{' '}
          <Link to="stats">{t('My statistics')}</Link>
        </p>
      </>
    ),
  },
  gambling: {
    title: 'Is this gambling?',
    short: 'No. Nobody earns money with your wagers.',
    Body: () => (
      <>
        <p>
          {t(
            'Gambling lives from chance, big hopes and a house that always wins. Here there is no house: what one friend loses, another one gets, and no money moves through this site.'
          )}
        </p>
        <p>
          {t(
            'Keep the stakes so small that losing is funny. If it is ever hard for you to stop betting, please do not use this app, and talk to somebody about it.'
          )}
        </p>
      </>
    ),
  },
  epistemology: {
    title: 'What is epistemology?',
    short: 'The part of philosophy that asks what we know, and how.',
    Body: () => (
      <>
        <p>
          {t(
            'Epistemology asks: what is knowledge, and when is a belief justified? One practical answer is that beliefs are not simply true or false. You hold each one more or less strongly, for example at 70%. Philosophers call this number a credence.'
          )}
        </p>
        <p>
          {t(
            'New evidence moves the number up or down. Bayes’ rule says how far: much if the evidence fits only one of the answers, and little if it fits all of them.'
          )}
        </p>
        <p>
          {t(
            'And what do wagers have to do with it? In 1926, the philosopher Frank Ramsey proposed to measure how strongly somebody believes something by the wagers that they would accept. This app does just that. Over time, you also see whether your numbers are calibrated: whether what you call 70% happens in 70% of the cases.'
          )}
        </p>
      </>
    ),
  },
  hygiene: {
    title: 'What is epistemic hygiene?',
    short: 'Small habits that keep wrong beliefs away.',
    Body: () => (
      <>
        <p>
          {t(
            'You wash your hands so that you do not get ill, and do not make others ill. Epistemic hygiene is the same for beliefs: with a few habits, you catch fewer wrong ones, and pass on fewer.'
          )}
        </p>
        <Steps
          steps={[
            {
              title: 'Say your number first.',
              text: 'Whoever hears the others before is pulled towards them. That is why numbers stay hidden here at first.',
            },
            {
              title: 'Ask where you know it from.',
              text: 'Have you seen it, or only heard it often? Hearing it five times from the same source counts once.',
            },
            {
              title: 'Look for what speaks against it.',
              text: 'What would you expect to see if you were wrong? Then look for exactly that.',
            },
            {
              title: 'Change your mind in small steps.',
              text: 'From 80% to 65% is no defeat. You only take in what is new.',
            },
            {
              title: 'Write it down.',
              text: 'Afterwards, we all believe that we knew it before. A saved number does not.',
            },
          ]}
        />
      </>
    ),
  },
}

import Trans from '../i18n/Trans'
import { t } from '../i18n'
import { useState, type ReactNode } from 'react'
import type { ResultOf } from './api'
import Link from '../Link'
import { EVERYTHING, formatQuery } from './claimQuery'
import { fullName } from './claims'
import Pills from '../ui/Pills'
import { formatScore } from './score'
import { Section } from './Section'
import { Button, ErrorText } from '../ui'
import { useLoad } from './useLoad'
import { hashOfQuery } from './useQuery'
import { useWhenVisible } from './useWhenVisible'

type Ranking = ResultOf<'/groups/{id}/rankings', 'get'>['allTime']['wagers']
type Period = 'thisYear' | 'allTime'

/** Who of a group is better, in the wagers and in the predictions that it sees */
export default function Rankings({ group, name }: { group: string; name: string }) {
  const { data, error, code, retry, look } = useLoad('/groups/{id}/rankings', {
    path: { id: group },
  })
  const [period, setPeriod] = useState<Period>('thisYear')
  useWhenVisible(look) // others may have a result in the meantime
  if (code === 'offline') {
    return <p className="text-gray-900">{t('The rankings need a connection.')}</p>
  }
  if (error) {
    return (
      <div className="space-y-3">
        <ErrorText>{error}</ErrorText>
        <Button onClick={retry}>{t('Try again')}</Button>
      </div>
    )
  }
  if (!data) return <p className="text-gray-600">{t('Loading…')}</p>
  const { wagers, predictions } = data[period]
  return (
    <>
      <Pills
        label={t('Result known')}
        options={[
          { value: 'thisYear', name: t('This year ({year})', { year: data.year }) },
          { value: 'allTime', name: t('All time') },
        ]}
        value={period}
        onChange={setPeriod}
      />
      <Table title={t('Wagers')} things={t('wagers')} ranking={wagers} format={withSign}>
        {t(
          'How much better somebody’s Brier score is than the average of the others in the same wager. More is better, and 0 is as good as the others. Guests do not count.'
        )}
      </Table>
      {wagers.places.length > 0 && (
        <p>
          <Link to="claims" suffix={hashOfQuery(detailsOf(name, wagers, period, data.year))}>
            {t('See the details')}
          </Link>
        </p>
      )}
      <Table
        title={t('Predictions')}
        things={t('predictions')}
        ranking={predictions}
        format={formatScore}
      >
        {t(
          'The average Brier score: 0 is perfect, 2 is the worst, so less is better. People set most of these results alone. Numbers that somebody shares from a wager count too.'
        )}
      </Table>
      <p className="text-sm text-gray-700">
        {t(
          'A wager or prediction counts if it was shared with the group before its result was known.'
        )}
      </p>
    </>
  )
}

/** The table with the finished wagers of the group, and the best others beside the user */
const detailsOf = (group: string, { places }: Ranking, period: Period, year: number) =>
  formatQuery({
    ...EVERYTHING,
    ...{ state: 'finished', kind: 'wager', group },
    after: period === 'thisYear' ? String(year) : null,
    show: places
      .filter(p => !p.you)
      .flatMap(p => p.username ?? [])
      .slice(0, 3),
  })

const withSign = (score: number) =>
  `${score > 0 ? '+' : score < 0 ? '−' : ''}${formatScore(Math.abs(score))}`

const HEAD = 'py-1 pl-3 text-right font-normal last:pr-1'
const CELL = 'py-2 pl-3 text-right whitespace-nowrap tabular-nums last:pr-1'

function Table({
  title,
  things,
  ranking: { minimum, places },
  format,
  children,
}: {
  title: string
  things: string
  ranking: Ranking
  format: (score: number) => string
  /** What the score means */
  children: ReactNode
}) {
  return (
    <Section title={title}>
      <p className="text-sm text-gray-700">
        <Trans
          text="{children} A place needs at least {minimum} {things}, as fewer say more about luck."
          children={children}
          minimum={minimum}
          things={things}
        />
      </p>
      <table className="w-full max-w-lg text-sm text-gray-900">
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr className="border-b border-gray-300 text-gray-600">
            <th scope="col" className="py-1 pl-1 text-left font-normal">
              {t('Place')}
            </th>
            <th scope="col" className="py-1 pl-3 text-left font-normal">
              {t('Name')}
            </th>
            <th scope="col" className={HEAD}>
              {t('Score')}
            </th>
            <th scope="col" className={HEAD}>
              {title}
            </th>
          </tr>
        </thead>
        <tbody>
          {places.map(({ member, you, rank, score, count, ...person }) => (
            <tr
              key={member}
              aria-current={you || undefined}
              className={`border-b border-gray-200 ${you ? 'bg-blue-50 font-semibold' : ''}`}
            >
              <td className="py-2 pl-1 tabular-nums">{rank ?? '–'}</td>
              <th
                scope="row"
                className={`py-2 pl-3 text-left wrap-anywhere ${you ? 'font-semibold' : 'font-normal'}`}
              >
                {fullName(person)}
                {you && (
                  <>
                    {' '}
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-normal text-gray-700">
                      {t('You')}
                    </span>
                  </>
                )}
              </th>
              <td className={CELL}>{score === null ? '–' : format(score)}</td>
              <td className={CELL}>
                {rank === null ? t('{count} of {minimum}', { count, minimum }) : count}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  )
}

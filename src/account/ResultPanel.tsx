import Trans from '../i18n/Trans'
import { t } from '../i18n'
import { useState } from 'react'
import { asUser } from './session'
import { call } from './api'
import { isWager, type Claim } from './claims'
import { today, whenKnown } from './days'
import { save as saveChange } from './delivery'
import { focusOnMount } from './focusOnMount'
import { Button, ErrorText, TextField } from '../ui'
import { useRequest } from './useRequest'

/** Asks what happened. One click is enough if it happened today. */
export default function ResultPanel({
  claim,
  onSaved,
  onNotSaved,
  onCancel,
}: {
  claim: Claim
  onSaved: (claim: Claim, message: string) => void
  onNotSaved: (why: 'waiting' | 'conflict') => void
  onCancel: () => void
}) {
  /** Null: today, whenever the user clicks */
  const [day, setDay] = useState(claim.result?.knownOn ?? null)
  const { error, run } = useRequest()
  const path = { id: claim.id }
  const save = (outcome: number | null) =>
    run(async () => {
      const body = { outcome, ...whenKnown(day ?? today()) }
      const result = await saveChange({ kind: 'result', claim, body })
      if (result.kind === 'saved') onSaved(result.claim, t('The result is saved.'))
      else onNotSaved(result.kind)
    })
  const clear = () =>
    run(async () => {
      onSaved(
        await asUser(call('delete', '/claims/{id}/result', { path })),
        t('The result is gone.')
      )
    })
  return (
    <section
      aria-labelledby="what-happened"
      onKeyDown={event => {
        if (event.key === 'Escape') onCancel()
      }}
      className="max-h-[70vh] space-y-3 overflow-y-auto p-1"
    >
      <h2
        id="what-happened"
        ref={focusOnMount}
        tabIndex={-1}
        className="text-sm font-medium text-gray-900 focus:outline-none"
      >
        {t('What happened?')}
      </h2>
      <div className="flex flex-wrap gap-2">
        {claim.outcomes.map(o => (
          <Button key={o.id} onClick={() => save(o.id)}>
            {o.label}
          </Button>
        ))}
        <Button onClick={() => save(null)}>{t('No valid result')}</Button>
      </div>
      {day === null ? (
        <p className="text-sm text-gray-700">
          <Trans
            text="Known since today. {button}"
            button={
              <Button look="quiet" onClick={() => setDay(today())}>
                {t('Another day')}
              </Button>
            }
          />
        </p>
      ) : (
        <TextField
          label={t('Known since')}
          hint={
            isWager(claim)
              ? t(
                  'For your own score, your numbers count until the end of this day. The wager counts in any case.'
                )
              : t('Your numbers count until the end of this day.')
          }
          type="date"
          max={today()}
          value={day}
          onChange={setDay}
        />
      )}
      {error && <ErrorText>{error}</ErrorText>}
      <div className="flex flex-wrap gap-x-6">
        <Button look="quiet" onClick={onCancel}>
          {t('Cancel')}
        </Button>
        {claim.result && (
          <Button look="quiet" onClick={clear}>
            {t('Remove the result')}
          </Button>
        )}
      </div>
    </section>
  )
}

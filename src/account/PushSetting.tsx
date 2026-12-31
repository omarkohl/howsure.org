import { useEffect, useState } from 'react'
import { t } from '../i18n'
import { ErrorText } from '../ui'
import { readPush, turnPushOff, turnPushOn, type PushState } from './push'
import { Section } from './Section'
import { useRequest } from './useRequest'

/** One switch for all kinds, for each device. */
export default function PushSetting({ onMessage }: { onMessage: (text: string) => void }) {
  const [state, setState] = useState<PushState | null>(null)
  /** What the user has just chosen, until it is done */
  const [chosen, setChosen] = useState<boolean | null>(null)
  const { error, run } = useRequest()

  useEffect(() => {
    let isLast = true
    readPush()
      .then(read => isLast && setState(read))
      // Without a connection there is nothing to choose, and the page says so already
      .catch(() => {})
    return () => {
      isLast = false
    }
  }, [])

  const change = (publicKey: string, isOn: boolean) =>
    run(async () => {
      onMessage('')
      setChosen(!isOn)
      try {
        if (isOn) await turnPushOff()
        else if (!(await turnPushOn(publicKey))) return setState({ kind: 'blocked' })
        setState({ kind: 'ready', publicKey, isOn: !isOn })
        onMessage(
          isOn
            ? t('This device gets no notifications any more.')
            : t('This device gets notifications now.')
        )
      } finally {
        setChosen(null)
      }
    })

  if (!state) return null
  return (
    <Section title={t('Notifications')}>
      {state.kind === 'ready' ? (
        <>
          <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-gray-900">
            <input
              type="checkbox"
              checked={chosen ?? state.isOn}
              onChange={() => change(state.publicKey, state.isOn)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-blue-600"
            />
            <span>{t('Notifications on this device, also while the site is closed')}</span>
          </label>
          <p className="text-sm text-gray-700">
            {t(
              'They say who it is from and what waits for you, not the claim. Logging out ends them on this device.'
            )}
          </p>
        </>
      ) : (
        <p className="text-sm text-gray-700">
          {state.kind === 'blocked'
            ? t(
                'Your browser blocks notifications from this site. You can change that in its settings.'
              )
            : t(
                'This browser cannot get notifications from here. On an iPhone or iPad, first add the site to the home screen.'
              )}
        </p>
      )}
      {error && <ErrorText>{error}</ErrorText>}
    </Section>
  )
}

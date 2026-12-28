import { t, type Text } from '../i18n'
import { Button } from '../ui'
import { Section } from './Section'
import { showShortcuts } from './shortcuts'
import { turn, useSetting, type Setting as SettingName } from './userSettings'

/** For those who use the app a lot. Nobody else has to know about it. */
export default function UsageSection() {
  return (
    <Section title={t('How you use the app')}>
      <Setting
        setting="startsWithTable"
        label="Start with the table of all wagers and predictions"
        note="The icon at the top left still leads to the main screen."
      />
      <Setting
        setting="shortcuts"
        label="Use keyboard shortcuts"
        note="Single keys then do something, for example N for a new wager. They do nothing while you type in a field."
      />
      <Button look="quiet" onClick={showShortcuts}>
        {t('Show all shortcuts')}
      </Button>
    </Section>
  )
}

function Setting({ setting, label, note }: { setting: SettingName; label: Text; note: Text }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-gray-900">
      <input
        type="checkbox"
        checked={useSetting(setting)}
        onChange={event => turn(setting, event.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-blue-600"
      />
      <span>
        {t(label)}
        <span className="block text-gray-600">{t(note)}</span>
      </span>
    </label>
  )
}

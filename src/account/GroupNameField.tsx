import { t } from '../i18n'
import { TextField } from '../ui'

export default function GroupNameField(props: {
  value: string
  onChange: (name: string) => void
  autoFocus?: boolean
}) {
  return <TextField label={t('Name of the group')} autoComplete="off" maxLength={50} {...props} />
}

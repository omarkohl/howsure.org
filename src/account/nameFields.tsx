import { TextField } from './ui'

interface Props {
  value: string
  onChange: (value: string) => void
  autoFocus?: boolean
}

export function UsernameField({ value, onChange, autoFocus = true }: Props) {
  return (
    <TextField
      label="Username"
      hint="3 to 20 characters: a-z, 0-9, - and _. Nobody else has the same one. Other people never see your email address. You can change it at any time."
      autoComplete="username"
      autoCapitalize="none"
      spellCheck={false}
      autoFocus={autoFocus}
      value={value}
      onChange={value => onChange(value.trim().toLowerCase())}
    />
  )
}

export function DisplayNameField({ value, onChange, autoFocus = true }: Props) {
  return (
    <TextField
      label="Your name"
      optional
      hint="What your friends call you, such as Bob. It shows instead of your username, and others can have the same one."
      autoComplete="nickname"
      autoFocus={autoFocus}
      value={value}
      onChange={onChange}
    />
  )
}

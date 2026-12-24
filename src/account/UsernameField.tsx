import { TextField } from './ui'

export default function UsernameField({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <TextField
      label="Username"
      hint="3 to 20 characters: a-z, 0-9, - and _. Other people know you by it, they never see your email address. You can change it at any time."
      autoComplete="username"
      autoCapitalize="none"
      spellCheck={false}
      autoFocus
      value={value}
      onChange={value => onChange(value.trim().toLowerCase())}
    />
  )
}

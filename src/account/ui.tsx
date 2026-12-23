import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      {children}
    </div>
  )
}

const LOOKS = {
  primary: 'bg-blue-600 px-4 text-white hover:bg-blue-700',
  secondary: 'border border-gray-300 bg-white px-4 text-gray-900 hover:bg-gray-50',
  quiet: 'text-blue-700 underline',
}

export function Button({
  children,
  onClick,
  look = 'secondary',
  submit = false,
}: {
  children: ReactNode
  onClick?: () => void
  look?: keyof typeof LOOKS
  submit?: boolean
}) {
  return (
    <button
      type={submit ? 'submit' : 'button'}
      onClick={onClick}
      className={`min-h-11 rounded-md py-2 text-sm font-medium wrap-anywhere focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none ${LOOKS[look]}`}
    >
      {children}
    </button>
  )
}

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="text-sm text-red-700">
      {children}
    </p>
  )
}

type TextFieldProps = {
  label: string
  hint?: ReactNode
  value: string
  onChange: (value: string) => void
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'id' | 'className'>

export function TextField({ label, hint, value, onChange, ...input }: TextFieldProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-900">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-gray-600">
          {hint}
        </p>
      )}
      <input
        {...input}
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        value={value}
        onChange={event => onChange(event.target.value)}
        className="mt-1 min-h-11 w-full max-w-sm rounded-md border border-gray-400 bg-white px-3 text-base text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
      />
    </div>
  )
}

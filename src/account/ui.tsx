import { useId, type FormEvent, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'

export function Page({
  title,
  wide = false,
  headingRef,
  children,
}: {
  title: string
  /** For lists, charts and several columns. Text and forms are easier to read in a narrow one. */
  wide?: boolean
  /** To send the user there when the page changes its content */
  headingRef?: Ref<HTMLHeadingElement>
  children: ReactNode
}) {
  return (
    <div className={`mx-auto w-full px-4 py-8 ${wide ? 'max-w-6xl sm:px-6 lg:px-8' : 'max-w-2xl'}`}>
      {/* It gets the focus after a navigation, which is no place to act */}
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-bold text-gray-900 focus:outline-none"
      >
        {title}
      </h1>
      {children}
    </div>
  )
}

const LOOKS = {
  primary: 'bg-blue-600 px-4 text-white hover:bg-blue-700',
  secondary: 'border border-gray-300 bg-white px-4 text-gray-900 hover:bg-gray-50',
  quiet: 'text-blue-700 underline',
  danger: 'bg-red-700 px-4 text-white hover:bg-red-800',
}

export function Button({
  children,
  onClick,
  look = 'secondary',
  submit = false,
  wide = false,
  name,
}: {
  children: ReactNode
  onClick?: () => void
  look?: keyof typeof LOOKS
  submit?: boolean
  /** As wide as the form */
  wide?: boolean
  /** Says more than the text, where several buttons have the same one */
  name?: string
}) {
  return (
    <button
      type={submit ? 'submit' : 'button'}
      onClick={onClick}
      aria-label={name}
      className={`${wide ? 'w-full' : ''} min-h-11 rounded-md py-2 text-sm font-medium wrap-anywhere focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none ${LOOKS[look]}`}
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

const FIELD =
  'mt-1 min-h-11 w-full rounded-md border border-gray-400 bg-white px-3 text-base text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none'

type TextFieldProps = {
  label: string
  hint?: ReactNode
  value: string
  onChange: (value: string) => void
  /** As wide as the form */
  wide?: boolean
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'id' | 'className'>

export function TextField({ label, hint, value, onChange, wide, ...input }: TextFieldProps) {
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
        className={`${FIELD} ${wide ? '' : 'max-w-sm'}`}
      />
    </div>
  )
}

export function TextArea({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-900">
        {label}
      </label>
      <textarea
        id={id}
        rows={2}
        value={value}
        onChange={event => onChange(event.target.value)}
        className={`${FIELD} block field-sizing-content py-2`}
      />
    </div>
  )
}

export function Form({ onSubmit, children }: { onSubmit: () => void; children: ReactNode }) {
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSubmit()
  }
  return (
    <form noValidate onSubmit={submit} className="mt-4 space-y-4">
      {children}
    </form>
  )
}

export function FormButtons({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-x-6 gap-y-2">{children}</div>
}

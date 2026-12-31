import {
  useId,
  type ComponentProps,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react'
import { FIELD, PAGE_WIDTH } from './looks'
import FieldError from './FieldError'
import { t } from '../i18n'

export function Page({
  title,
  wide = false,
  headingRef,
  below,
  children,
}: {
  title: string
  /** For lists, charts and several columns. Text and forms are easier to read in a narrow one, at the same left edge. */
  wide?: boolean
  /** To send the user there when the page changes its content */
  headingRef?: Ref<HTMLHeadingElement>
  /** What decides itself how wide it is */
  below?: ReactNode
  children: ReactNode
}) {
  const content = (
    <div className={`${PAGE_WIDTH} ${below ? 'pt-8' : 'py-8'}`}>
      {/* It gets the focus after a navigation, which is no place to act */}
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-bold wrap-anywhere text-gray-900 focus:outline-none"
      >
        {title}
      </h1>
      {wide ? children : <div className="max-w-2xl">{children}</div>}
    </div>
  )
  if (!below) return content
  return (
    <>
      {content}
      <div className="pb-8">{below}</div>
    </>
  )
}

const LOOKS = {
  primary: 'bg-blue-600 px-5 text-base font-semibold text-white hover:bg-blue-800',
  secondary: 'border border-gray-300 bg-white px-4 text-gray-900 hover:bg-gray-50',
  quiet: 'text-blue-700 underline',
  /** A question beside something, which must not stand out */
  hint: 'text-gray-700 focus-visible:ring-inset underline decoration-dotted underline-offset-4',
  danger: 'bg-red-700 px-4 text-white hover:bg-red-800',
  /** One more row of a list */
  add: 'flex w-full max-w-xl items-center justify-center gap-2 border border-dashed border-gray-400 bg-white px-4 text-gray-700 hover:bg-gray-50',
}

export function Button({
  children,
  onClick,
  look = 'secondary',
  submit = false,
  wide = false,
  name,
  isBlocked = false,
  ...rest
}: {
  children: ReactNode
  look?: keyof typeof LOOKS
  submit?: boolean
  /** As wide as the form */
  wide?: boolean
  /** Says more than the text, where several buttons have the same one */
  name?: string
  /** For a moment, while something else is saved. The focus stays. */
  isBlocked?: boolean
} & Omit<ComponentProps<'button'>, 'className' | 'type' | 'name' | 'aria-label'>) {
  return (
    <button
      {...rest}
      type={submit ? 'submit' : 'button'}
      onClick={isBlocked ? undefined : onClick}
      aria-disabled={isBlocked || undefined}
      aria-label={name}
      className={`${wide ? 'w-full' : ''} min-h-11 rounded-2xl py-2 text-sm font-medium wrap-anywhere focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:text-gray-500 ${LOOKS[look]}`}
    >
      {children}
    </button>
  )
}

/** Only an icon, so it needs a name. */
export function IconButton({
  name,
  isDanger = false,
  children,
  ...rest
}: {
  name: string
  isDanger?: boolean
  children: ReactNode
} & Omit<ComponentProps<'button'>, 'className' | 'type' | 'name' | 'aria-label'>) {
  return (
    <button
      {...rest}
      type="button"
      aria-label={name}
      className={`flex size-11 shrink-0 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 enabled:hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 ${
        isDanger ? 'text-red-700' : 'text-gray-700'
      }`}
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

/** What can stay empty stands back until something is in it. */
const fieldLook = (stepsBack: boolean) =>
  `w-full ${FIELD} ${stepsBack ? 'border-gray-300 bg-gray-50 text-gray-500 focus:bg-white focus:text-gray-900' : 'border-gray-400 bg-white text-gray-900'}`

function Label({ id, optional, children }: { id: string; optional: boolean; children: string }) {
  return (
    <label
      htmlFor={id}
      className={`block text-sm font-medium ${optional ? 'text-gray-600' : 'text-gray-900'}`}
    >
      {children}
      {optional && ` ${t('(optional)')}`}
    </label>
  )
}

type TextFieldProps = {
  label: string
  optional?: boolean
  hint?: ReactNode
  value: string
  onChange: (value: string) => void
  /** As wide as the form */
  wide?: boolean
  /** Beside the label */
  help?: ReactNode
  /** Buttons in the same line, for the same value */
  after?: ReactNode
  /** The name under which the form has a problem with it */
  at?: string
  ref?: Ref<HTMLInputElement>
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'id' | 'className'>

export function TextField({
  label,
  optional = false,
  hint,
  value,
  onChange,
  wide,
  help,
  after,
  at,
  ...input
}: TextFieldProps) {
  const id = useId()
  return (
    <div>
      <div className="flex items-center">
        <Label id={id} optional={optional}>
          {label}
        </Label>
        {help}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-gray-600">
          {hint}
        </p>
      )}
      <div className={`@container mt-1 flex items-center gap-1 ${wide ? '' : 'max-w-sm'}`}>
        <input
          {...input}
          id={id}
          aria-describedby={hint ? `${id}-hint` : undefined}
          value={value}
          onChange={event => onChange(event.target.value)}
          className={`min-w-0 ${fieldLook(optional && !value)}`}
        />
        {after}
      </div>
      {at !== undefined && <FieldError at={at} />}
    </div>
  )
}

export function TextArea({
  label,
  optional = false,
  value,
  onChange,
  at,
}: {
  label: string
  optional?: boolean
  value: string
  onChange: (value: string) => void
  /** The name under which the form has a problem with it */
  at?: string
}) {
  const id = useId()
  return (
    <div>
      <Label id={id} optional={optional}>
        {label}
      </Label>
      <textarea
        id={id}
        rows={2}
        value={value}
        onChange={event => onChange(event.target.value)}
        className={`${fieldLook(optional && !value)} mt-1 block field-sizing-content py-2`}
      />
      {at !== undefined && <FieldError at={at} />}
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

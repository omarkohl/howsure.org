import { t } from '../i18n'
import { useState, useRef, useEffect } from 'react'

interface InlineEditProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  multiline?: boolean
  className?: string
  displayClassName?: string
  autoFocus?: boolean
}

export default function InlineEdit({
  value,
  onChange,
  placeholder = t('Click to edit'),
  multiline = false,
  className = '',
  displayClassName = '',
  autoFocus = false,
}: InlineEditProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const displayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      if (!multiline) {
        ;(inputRef.current as HTMLInputElement).select()
      }
    }
  }, [isEditing, multiline])

  // Grow the textarea with its content instead of scrolling inside a fixed box
  useEffect(() => {
    if (!isEditing || !multiline || !inputRef.current) return
    const textarea = inputRef.current
    textarea.style.height = 'auto'
    textarea.style.height = `${textarea.scrollHeight}px`
  }, [isEditing, multiline, editValue])

  useEffect(() => {
    if (autoFocus && displayRef.current) {
      displayRef.current.focus()
    }
  }, [autoFocus])

  const handleClick = () => {
    setEditValue(value)
    setIsEditing(true)
  }

  const handleBlur = () => {
    setIsEditing(false)
    onChange(editValue)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !multiline) {
      e.preventDefault()
      handleBlur()
    } else if (e.key === 'Escape') {
      setEditValue(value)
      setIsEditing(false)
    }
  }

  const handleDisplayKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleClick()
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Start editing on any printable character
      setEditValue('')
      setIsEditing(true)
    }
  }

  if (isEditing) {
    const commonProps = {
      value: editValue,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setEditValue(e.target.value),
      onBlur: handleBlur,
      onKeyDown: handleKeyDown,
      className: `w-full rounded border border-blue-500 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`,
    }

    if (multiline) {
      return (
        <textarea
          {...commonProps}
          ref={inputRef as React.RefObject<HTMLTextAreaElement>}
          rows={3}
          className={`${commonProps.className} resize-none overflow-hidden`}
        />
      )
    }

    return <input {...commonProps} ref={inputRef as React.RefObject<HTMLInputElement>} />
  }

  const displayText = value || placeholder
  const isPlaceholder = !value

  return (
    <div
      ref={displayRef}
      onClick={handleClick}
      onKeyDown={handleDisplayKeyDown}
      tabIndex={0}
      role="button"
      aria-label={isPlaceholder ? placeholder : undefined}
      title={t('Click to edit')}
      className={`cursor-text rounded px-3 py-2 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${displayClassName} ${
        isPlaceholder ? 'text-gray-500' : ''
      } ${multiline ? 'whitespace-pre-wrap' : ''}`}
    >
      {displayText}
    </div>
  )
}

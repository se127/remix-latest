import type { Handle } from 'remix/component'
import { css } from 'remix/component'

interface InputProps {
  id: string
  name: string
  defaultValue?: string
  placeholder?: string
  required?: boolean
  maxLength?: number
  invalid?: boolean
  describedBy?: string
  autoFocus?: boolean
}

export function Input(handle: Handle<InputProps>) {
  return () => {
    let {
      id,
      name,
      defaultValue,
      placeholder,
      required,
      maxLength,
      invalid,
      describedBy,
      autoFocus,
    } = handle.props

    return (
      <input
        id={id}
        name={name}
        type="text"
        defaultValue={defaultValue}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        autoFocus={autoFocus}
        mix={inputStyle}
      />
    )
  }
}

const inputStyle = css({
  display: 'block',
  width: '100%',
  minWidth: 0,
  height: '36px',
  padding: '4px 12px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--input)',
  backgroundColor: 'transparent',
  color: 'var(--foreground)',
  fontSize: '16px',
  lineHeight: 1.25,
  boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  outline: 'none',
  transition: 'color 150ms, box-shadow 150ms, border-color 150ms',
  '&::placeholder': { color: 'var(--muted-foreground)' },
  '&:focus-visible': {
    borderColor: 'var(--ring)',
    boxShadow: '0 0 0 3px color-mix(in oklab, var(--ring) 50%, transparent)',
  },
  '&[aria-invalid="true"]': {
    borderColor: 'var(--destructive)',
    boxShadow: '0 0 0 3px color-mix(in oklab, var(--destructive) 20%, transparent)',
  },
  '&:disabled': { pointerEvents: 'none', cursor: 'not-allowed', opacity: 0.5 },
  '@media (min-width: 768px)': { fontSize: '14px' },
})

import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

export type ButtonVariant = 'default' | 'destructive' | 'outline'
export type ButtonSize = 'default' | 'sm' | 'icon' | 'icon-sm'

interface ButtonProps {
  children?: RemixNode
  variant?: ButtonVariant
  size?: ButtonSize
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  ariaLabel?: string
}

export function Button(handle: Handle<ButtonProps>) {
  return () => {
    let {
      children,
      variant = 'default',
      size = 'default',
      type = 'button',
      disabled,
      ariaLabel,
    } = handle.props

    return (
      <button
        type={type}
        disabled={disabled}
        aria-label={ariaLabel}
        mix={buttonStyle(variant, size)}
      >
        {children}
      </button>
    )
  }
}

const base = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px',
  flexShrink: 0,
  whiteSpace: 'nowrap',
  borderRadius: 'var(--radius-md)',
  border: '1px solid transparent',
  fontSize: '14px',
  fontWeight: 500,
  lineHeight: 1,
  textDecoration: 'none',
  cursor: 'pointer',
  outline: 'none',
  transition: 'color 150ms, background-color 150ms, border-color 150ms, box-shadow 150ms',
  '&:focus-visible': {
    borderColor: 'var(--ring)',
    boxShadow: '0 0 0 3px color-mix(in oklab, var(--ring) 50%, transparent)',
  },
  '&:disabled': {
    pointerEvents: 'none',
    opacity: 0.5,
  },
  '& svg': {
    pointerEvents: 'none',
    flexShrink: 0,
    width: '16px',
    height: '16px',
  },
} satisfies Parameters<typeof css>[0]

const sizes = {
  default: { height: '36px', padding: '0 16px' },
  sm: { height: '32px', gap: '6px', padding: '0 12px' },
  icon: { width: '36px', height: '36px', padding: 0 },
  'icon-sm': { width: '32px', height: '32px', padding: 0 },
} satisfies Record<ButtonSize, Parameters<typeof css>[0]>

const variants = {
  default: {
    backgroundColor: 'var(--primary)',
    color: 'var(--primary-foreground)',
    boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    '&:hover': { backgroundColor: 'color-mix(in oklab, var(--primary) 90%, transparent)' },
  },
  destructive: {
    backgroundColor: 'var(--background)',
    borderColor: 'var(--input)',
    color: 'var(--destructive)',
    boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    '&:hover': {
      backgroundColor: 'var(--accent)',
      color: 'var(--destructive)',
    },
  },
  outline: {
    backgroundColor: 'var(--background)',
    borderColor: 'var(--input)',
    color: 'var(--foreground)',
    boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    '&:hover': { backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' },
  },
} satisfies Record<ButtonVariant, Parameters<typeof css>[0]>

export function buttonStyle(variant: ButtonVariant = 'default', size: ButtonSize = 'default') {
  return css({
    ...base,
    ...sizes[size],
    ...variants[variant],
  })
}

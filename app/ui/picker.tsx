import { css } from 'remix/component'

// Shared shell for the icon-button pickers (theme and language) in the page header.
export const pickerGroupStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '2px',
  flexShrink: 0,
  padding: '3px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border)',
  backgroundColor: 'var(--muted)',
})

export const pickerOptionStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '28px',
  height: '28px',
  padding: 0,
  borderRadius: 'calc(var(--radius-md) - 3px)',
  border: '1px solid transparent',
  backgroundColor: 'transparent',
  color: 'var(--muted-foreground)',
  cursor: 'pointer',
  outline: 'none',
  transition: 'color 150ms, background-color 150ms, border-color 150ms, box-shadow 150ms',
  '&:hover': { color: 'var(--foreground)' },
  '&:focus-visible': {
    borderColor: 'var(--ring)',
    boxShadow: '0 0 0 3px color-mix(in oklab, var(--ring) 50%, transparent)',
  },
  '&[aria-pressed="true"]': {
    backgroundColor: 'var(--background)',
    color: 'var(--foreground)',
    boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  },
  '& svg': { width: '16px', height: '16px' },
})

import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

interface TooltipProps {
  label: string
  lang?: string
  style?: Record<string, string | number>
  anchor?: 'element' | 'cursor'
  children?: RemixNode
}

export function Tooltip(handle: Handle<TooltipProps>) {
  return () => {
    let { label, lang, style, anchor = 'element', children } = handle.props

    return (
      <span
        data-tooltip="true"
        data-tooltip-cursor={anchor === 'cursor' ? 'true' : undefined}
        style={style}
        mix={rootStyle}
      >
        {children}
        <span role="tooltip" lang={lang} mix={contentStyle}>
          {label}
        </span>
      </span>
    )
  }
}

const rootStyle = css({
  position: 'relative',
  display: 'inline-flex',
})

const contentStyle = css({
  position: 'fixed',
  top: 0,
  left: 0,
  zIndex: 50,
  padding: '6px 12px',
  borderRadius: 'var(--radius-md)',
  backgroundColor: 'var(--primary)',
  color: 'var(--primary-foreground)',
  fontSize: '12px',
  fontWeight: 500,
  lineHeight: 1,
  whiteSpace: 'nowrap',
  pointerEvents: 'none',
  opacity: 0,
  visibility: 'hidden',
  transition: 'opacity 150ms',
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  '&[data-open="true"]': { opacity: 1, visibility: 'visible' },
})

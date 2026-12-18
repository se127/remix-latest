import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

export function Badge(handle: Handle<{ children?: RemixNode }>) {
  return () => <span mix={badgeStyle}>{handle.props.children}</span>
}

const badgeStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 'fit-content',
  flexShrink: 0,
  whiteSpace: 'nowrap',
  gap: '4px',
  padding: '2px 8px',
  borderRadius: '9999px',
  border: '1px solid transparent',
  backgroundColor: 'var(--secondary)',
  color: 'var(--secondary-foreground)',
  fontSize: '12px',
  fontWeight: 500,
  lineHeight: 1.35,
})

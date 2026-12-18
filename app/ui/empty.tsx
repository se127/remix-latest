import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

type ChildrenProps = { children?: RemixNode }

export function Empty(handle: Handle<ChildrenProps>) {
  return () => <div mix={emptyStyle}>{handle.props.children}</div>
}

export function EmptyHeader(handle: Handle<ChildrenProps>) {
  return () => <div mix={emptyHeaderStyle}>{handle.props.children}</div>
}

export function EmptyMedia(handle: Handle<ChildrenProps>) {
  return () => <div mix={emptyMediaStyle}>{handle.props.children}</div>
}

export function EmptyTitle(handle: Handle<ChildrenProps>) {
  return () => <div mix={emptyTitleStyle}>{handle.props.children}</div>
}

export function EmptyDescription(handle: Handle<ChildrenProps>) {
  return () => <p mix={emptyDescriptionStyle}>{handle.props.children}</p>
}

const emptyStyle = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '24px',
  minWidth: 0,
  padding: '24px',
  borderRadius: 'var(--radius-lg)',
  border: '1px dashed var(--border)',
  textAlign: 'center',
  textWrap: 'balance',
  '@media (min-width: 768px)': { padding: '48px' },
})

const emptyHeaderStyle = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '8px',
  maxWidth: '384px',
  textAlign: 'center',
})

const emptyMediaStyle = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '40px',
  height: '40px',
  flexShrink: 0,
  borderRadius: 'var(--radius-lg)',
  backgroundColor: 'var(--muted)',
  color: 'var(--foreground)',
  '& svg': {
    width: '24px',
    height: '24px',
    pointerEvents: 'none',
    flexShrink: 0,
  },
})

const emptyTitleStyle = css({
  fontSize: '18px',
  fontWeight: 500,
  lineHeight: 1.3,
  letterSpacing: '-0.025em',
})

const emptyDescriptionStyle = css({
  margin: 0,
  fontSize: '14px',
  lineHeight: 1.6,
  color: 'var(--muted-foreground)',
  textWrap: 'balance',
})

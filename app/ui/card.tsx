import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

type ChildrenProps = { children?: RemixNode }

export function Card(handle: Handle<ChildrenProps>) {
  return () => <div mix={cardStyle}>{handle.props.children}</div>
}

export function CardHeader(handle: Handle<ChildrenProps>) {
  return () => <div mix={cardHeaderStyle}>{handle.props.children}</div>
}

export function CardTitle(handle: Handle<ChildrenProps>) {
  return () => <div mix={cardTitleStyle}>{handle.props.children}</div>
}

export function CardDescription(handle: Handle<ChildrenProps>) {
  return () => <div mix={cardDescriptionStyle}>{handle.props.children}</div>
}

export function CardAction(handle: Handle<ChildrenProps>) {
  return () => <div mix={cardActionStyle}>{handle.props.children}</div>
}

export function CardContent(handle: Handle<ChildrenProps>) {
  return () => <div mix={cardContentStyle}>{handle.props.children}</div>
}

const cardStyle = css({
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'start',
  minHeight: 0,
  maxHeight: '100%',
  gap: '24px',
  padding: '24px 0',
  borderRadius: 'var(--radius-xl)',
  border: '1px solid var(--border)',
  backgroundColor: 'var(--card)',
  color: 'var(--card-foreground)',
  boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  '@media (max-height: 480px)': { padding: '16px 0', gap: '16px' },
})

const cardHeaderStyle = css({
  display: 'grid',
  flexShrink: 0,
  gridTemplateColumns: '1fr auto',
  alignItems: 'start',
  rowGap: '6px',
  columnGap: '16px',
  padding: '0 24px',
})

const cardTitleStyle = css({
  gridColumn: 1,
  gridRow: 1,
  fontSize: '16px',
  fontWeight: 600,
  lineHeight: 1.25,
  letterSpacing: '-0.01em',
})

const cardDescriptionStyle = css({
  gridColumn: 1,
  gridRow: 2,
  fontSize: '14px',
  lineHeight: 1.5,
  color: 'var(--muted-foreground)',
})

const cardActionStyle = css({
  gridColumn: 2,
  gridRow: '1 / span 2',
  justifySelf: 'end',
  alignSelf: 'start',
})

const cardContentStyle = css({
  display: 'flex',
  flexDirection: 'column',
  flex: '1 1 auto',
  minHeight: 0,
  padding: '0 24px',
})

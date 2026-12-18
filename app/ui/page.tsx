import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

export function PageShell(handle: Handle<{ children?: RemixNode }>) {
  return () => (
    <main mix={shellStyle}>
      <div mix={containerStyle}>{handle.props.children}</div>
    </main>
  )
}

export function PageHeader(
  handle: Handle<{ title: string; description: string; action?: RemixNode }>,
) {
  return () => (
    <header mix={headerStyle}>
      <div mix={headingStyle}>
        <h1 mix={titleStyle}>{handle.props.title}</h1>
        <p mix={descriptionStyle}>{handle.props.description}</p>
      </div>
      {handle.props.action}
    </header>
  )
}

const shellStyle = css({
  height: '100dvh',
  padding: '48px 16px',
  '@media (max-width: 640px)': { padding: '24px 16px' },
  '@media (max-height: 480px)': { padding: '16px 16px' },
})

const containerStyle = css({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  maxWidth: '640px',
  height: '100%',
  minHeight: 0,
  margin: '0 auto',
})

const headerStyle = css({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: '16px',
})

const headingStyle = css({
  display: 'grid',
  gap: '6px',
  minWidth: 0,
})

const titleStyle = css({
  margin: 0,
  fontSize: '30px',
  fontWeight: 700,
  lineHeight: 1.2,
  letterSpacing: '-0.025em',
})

const descriptionStyle = css({
  margin: 0,
  fontSize: '14px',
  lineHeight: 1.5,
  color: 'var(--muted-foreground)',
})

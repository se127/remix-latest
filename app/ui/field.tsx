import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

type ChildrenProps = { children?: RemixNode }

export function Field(handle: Handle<ChildrenProps>) {
  return () => <div mix={fieldStyle}>{handle.props.children}</div>
}

export function FieldLabel(handle: Handle<{ htmlFor?: string; children?: RemixNode }>) {
  return () => (
    <label htmlFor={handle.props.htmlFor} mix={fieldLabelStyle}>
      {handle.props.children}
    </label>
  )
}

const fieldStyle = css({
  display: 'grid',
  gap: '8px',
})

const fieldLabelStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  fontSize: '14px',
  fontWeight: 500,
  lineHeight: 1.2,
  color: 'var(--foreground)',
})

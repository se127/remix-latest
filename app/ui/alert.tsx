import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

export function Alert(handle: Handle<{ id?: string; children?: RemixNode }>) {
  return () => (
    <div id={handle.props.id} role="alert" mix={alertStyle}>
      {handle.props.children}
    </div>
  )
}

const alertStyle = css({
  padding: '8px 12px',
  borderRadius: 'var(--radius-lg)',
  border: '1px solid color-mix(in oklab, var(--destructive) 40%, transparent)',
  backgroundColor: 'color-mix(in oklab, var(--destructive) 8%, transparent)',
  color: 'var(--destructive)',
  fontSize: '13px',
  lineHeight: 1.45,
})

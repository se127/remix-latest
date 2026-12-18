import type { Handle, RemixNode } from 'remix/component'
import { css } from 'remix/component'

interface ScrollAreaProps {
  children?: RemixNode
  label?: string
}

export function ScrollArea(handle: Handle<ScrollAreaProps>) {
  return () => {
    let { children, label } = handle.props

    return (
      <div
        role={label ? 'region' : undefined}
        aria-label={label}
        data-scroll-area="true"
        mix={scrollAreaStyle}
      >
        <div data-scroll-area-viewport="true" mix={viewportStyle}>
          {children}
        </div>
        <div
          data-scroll-area-scrollbar="true"
          role="scrollbar"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          tabIndex={0}
          mix={scrollbarStyle}
        >
          <div data-scroll-area-thumb="true" mix={thumbStyle} />
        </div>
      </div>
    )
  }
}

const scrollAreaStyle = css({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  flex: '1 1 auto',
  minHeight: 0,
  // The overlay scrollbar takes no layout space; this keeps the list gutter flush.
  marginInlineEnd: '-6px',
  paddingInlineEnd: '6px',
  '&[data-scrollable="true"]:hover [data-scroll-area-scrollbar]': { opacity: 1 },
  '&[data-scrollable="true"]:focus-within [data-scroll-area-scrollbar]': { opacity: 1 },
  '&[data-scrollable="true"][data-dragging="true"] [data-scroll-area-scrollbar]': { opacity: 1 },
  '&[data-scrollable="true"]:hover [data-scroll-area-thumb]': { pointerEvents: 'auto' },
  '&[data-scrollable="true"]:focus-within [data-scroll-area-thumb]': { pointerEvents: 'auto' },
  '&[data-scrollable="true"][data-dragging="true"] [data-scroll-area-thumb]': {
    pointerEvents: 'auto',
    cursor: 'grabbing',
  },
  // Keyboard focus lands on the 6px scrollbar container, so the visible ring is drawn around the thumb.
  '& [data-scroll-area-scrollbar]:focus-visible': { outline: 'none' },
  '& [data-scroll-area-scrollbar]:focus-visible [data-scroll-area-thumb]': {
    backgroundColor: 'var(--muted-foreground)',
    boxShadow: '0 0 0 2px var(--ring)',
  },
  // Touch screens have no hover, so the bar stays visible and its thumb can be dragged.
  '@media (pointer: coarse)': {
    '&[data-scrollable="true"] [data-scroll-area-scrollbar]': { opacity: 1 },
    '&[data-scrollable="true"] [data-scroll-area-thumb]': { pointerEvents: 'auto' },
    // Widen the touch target around the thin thumb; the pseudo-element moves with it.
    '&[data-scrollable="true"] [data-scroll-area-thumb]::before': {
      content: '""',
      position: 'absolute',
      inset: '-4px -6px',
    },
  },
})

const viewportStyle = css({
  flex: '1 1 auto',
  minHeight: 0,
  overflowY: 'auto',
  overflowX: 'hidden',
  overscrollBehavior: 'contain',
})

const scrollbarStyle = css({
  position: 'absolute',
  top: 0,
  insetInlineEnd: 0,
  bottom: 0,
  width: '6px',
  opacity: 0,
  pointerEvents: 'none',
  transition: 'opacity 200ms ease',
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
})

const thumbStyle = css({
  position: 'relative',
  width: '100%',
  minHeight: '20px',
  borderRadius: '9999px',
  backgroundColor: 'color-mix(in oklab, var(--muted-foreground) 35%, transparent)',
  pointerEvents: 'none',
  cursor: 'grab',
  touchAction: 'none',
})
